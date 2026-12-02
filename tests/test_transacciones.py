import os
import unittest
from datetime import date
from unittest.mock import patch


class TestTransacciones(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with patch.dict(os.environ, DATABASE_URL='sqlite:///:memory:', SECRET_KEY='test-transacciones'):
            from app import create_app
            cls.app = create_app()
        cls.app.config['TESTING'] = True

    def setUp(self):
        from database import db, PermisoRol, Rol, Sede, Turno, Usuario
        self.db = db
        with self.app.app_context():
            db.drop_all()
            db.create_all()
            db.session.add_all([
                Rol(id_rol=1, nombre_rol='administrativo'),
                Rol(id_rol=2, nombre_rol='productores'),
                Rol(id_rol=3, nombre_rol='checklisters'),
                Sede(id_sede=1, nombre_sede='Sede Uno'),
                Sede(id_sede=2, nombre_sede='Sede Dos'),
                Turno(id_turno='NA', nombre_turno='N/A'),
                Usuario(id_usuario='admin', username='admin', password_hash='unused', id_rol=1, id_sede=1, id_turno='NA'),
                Usuario(id_usuario='manager', username='manager', password_hash='unused', id_rol=1, id_sede=2, id_turno='NA'),
                Usuario(id_usuario='producer', username='producer', password_hash='unused', id_rol=2, id_sede=1, id_turno='NA'),
                Usuario(id_usuario='checklister', username='checklister', password_hash='unused', id_rol=3, id_sede=1, id_turno='NA'),
            ])
            db.session.add(PermisoRol(id_rol=2, modulo='transaccion', lectura=True, escritura=True))
            db.session.commit()
        self.client = self.app.test_client()
        with self.client.session_transaction() as session:
            session['_user_id'] = 'admin'
            session['_fresh'] = True
            session['_csrf_token'] = 'test-token'

    def test_admin_can_create_and_view_transactions(self):
        response = self.client.post('/transaccion', data={
            'csrf_token': 'test-token',
            'tipo': 'ingreso',
            'fecha': date.today().isoformat(),
            'concepto': 'Venta mostrador',
            'monto': '125.50',
            'descripcion': 'Turno mañana',
        })
        self.assertEqual(response.status_code, 302)

        page = self.client.get('/transaccion')
        self.assertEqual(page.status_code, 200)
        self.assertIn(b'Transacci\xc3\xb3n', page.data)
        self.assertIn(b'Venta mostrador', page.data)
        self.assertIn(b'125.50', page.data)

    def test_sede_administrator_can_use_the_module_and_sees_only_own_transactions(self):
        from database import Transaccion
        with self.app.app_context():
            self.db.session.add(Transaccion(
                fecha=date.today(), tipo='ingreso', concepto='Otra sede',
                monto=20, id_sede=1, id_usuario='admin',
            ))
            self.db.session.commit()
        with self.client.session_transaction() as session:
            session['_user_id'] = 'manager'

        page = self.client.get('/transaccion')
        self.assertEqual(page.status_code, 200)
        self.assertIn(b'>Transacci\xc3\xb3n</a>', page.data)
        self.assertNotIn(b'Otra sede', page.data)
        response = self.client.post('/transaccion', data={
            'csrf_token': 'test-token',
            'tipo': 'gasto',
            'fecha': date.today().isoformat(),
            'concepto': 'Compra local',
            'monto': '12.30',
        })
        self.assertEqual(response.status_code, 302)
        page = self.client.get('/transaccion')
        self.assertIn(b'Compra local', page.data)
        self.assertNotIn(b'Otra sede', page.data)
        with self.app.app_context():
            saved = self.db.session.query(Transaccion).filter_by(concepto='Compra local').one()
            self.assertEqual(saved.id_sede, 2)

    def test_non_admin_cannot_view_or_create_even_with_module_permission(self):
        for user_id in ('producer', 'checklister'):
            with self.subTest(user_id=user_id):
                with self.client.session_transaction() as session:
                    session['_user_id'] = user_id
                page = self.client.get('/transaccion')
                self.assertEqual(page.status_code, 302)
                self.assertNotIn('/transaccion', page.headers['Location'])

                response = self.client.post('/transaccion', data={
                    'csrf_token': 'test-token',
                    'tipo': 'ingreso',
                    'fecha': date.today().isoformat(),
                    'concepto': 'Intento no autorizado',
                    'monto': '10',
                })
                self.assertEqual(response.status_code, 302)
                with self.app.app_context():
                    from database import Transaccion
                    self.assertEqual(Transaccion.query.count(), 0)

    def test_invalid_amount_is_not_saved(self):
        for amount in ('nan', '10.001'):
            with self.subTest(amount=amount):
                response = self.client.post('/transaccion', data={
                    'csrf_token': 'test-token',
                    'tipo': 'gasto',
                    'fecha': date.today().isoformat(),
                    'concepto': 'Compra',
                    'monto': amount,
                })
                self.assertEqual(response.status_code, 302)
        with self.app.app_context():
            from database import Transaccion
            self.assertEqual(Transaccion.query.count(), 0)
