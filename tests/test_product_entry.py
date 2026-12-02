import os
import unittest
from unittest.mock import patch


class TestProductEntry(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with patch.dict(os.environ, DATABASE_URL='sqlite:///:memory:', SECRET_KEY='test-product-entry'):
            from app import create_app
            cls.app = create_app()
        cls.app.config['TESTING'] = True

    def setUp(self):
        from database import db, Producto, Rol, Sede, Turno, Usuario
        self.db = db
        with self.app.app_context():
            db.drop_all()
            db.create_all()
            db.session.add_all([
                Rol(id_rol=1, nombre_rol='administrativo'),
                Sede(id_sede=1, nombre_sede='Almacen'),
                Turno(id_turno='NA', nombre_turno='N/A'),
                Usuario(id_usuario='admin', username='admin', password_hash='unused',
                        id_rol=1, id_sede=1, id_turno='NA'),
                Producto(id_producto='P1', nombre_producto='Producto existente',
                         area='cocina', id_area='Abarrotes', estado='Activo'),
            ])
            db.session.commit()
        self.client = self.app.test_client()
        with self.client.session_transaction() as session:
            session['_user_id'] = 'admin'
            session['_fresh'] = True
            session['_csrf_token'] = 'test-token'

    def product_data(self, **overrides):
        data = {
            'action': 'create_product',
            'id_producto': 'NUEVO123',
            'nombre_producto': 'Harina integral',
            'area': 'Cocina',
            'subarea': 'Cocina_Fria',
            'unidad': 'kg',
            'costo_unitario': '2.50',
            'estado': 'Activo',
            'stock_actual': '3',
            'punto_minimo': '1',
        }
        data.update(overrides)
        return data

    def post_ajax(self, data):
        return self.client.post(
            '/inventario',
            data=data,
            headers={'X-CSRFToken': 'test-token', 'X-Requested-With': 'XMLHttpRequest'},
        )

    def test_form_has_required_fields_and_known_ids_for_client_validation(self):
        response = self.client.get('/inventario')
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'name="id_producto"', response.data)
        self.assertIn(b'action="/inventario"', response.data)
        self.assertIn(b'pattern="[A-Za-z0-9]{1,50}"', response.data)
        self.assertIn(b'name="costo_unitario"', response.data)
        self.assertIn(b'window.INVENTORY_PRODUCT_IDS = ["P1"]', response.data)
        self.assertIn(b'>Limpiar</button>', response.data)

    def test_success_inserts_product_stock_and_returns_all_product_fields(self):
        response = self.post_ajax(self.product_data())
        self.assertEqual(response.status_code, 201)
        result = response.get_json()
        self.assertTrue(result['ok'])
        self.assertEqual(result['message'], 'Producto registrado exitosamente.')
        self.assertEqual(result['product'], {
            'id_producto': 'NUEVO123',
            'nombre_producto': 'Harina integral',
            'id_area': 'cocina',
            'area': 'cocina',
            'subarea': 'cocina_fria',
            'unidad': 'kg',
            'costo_unitario': 2.5,
            'estado': 'Activo',
        })
        with self.app.app_context():
            from database import InventarioSede, Producto
            product = self.db.session.get(Producto, 'NUEVO123')
            stock = self.db.session.get(InventarioSede, (1, 'NUEVO123'))
            self.assertEqual(product.id_area, product.area)
            self.assertEqual((stock.stock_actual, stock.punto_minimo), (3, 1))

    def test_product_is_flushed_before_its_initial_stock_row(self):
        from database import InventarioSede, Producto
        flush_pending_types = []
        original_flush = self.db.session.flush

        def capture_pending_objects(*args, **kwargs):
            flush_pending_types.append({type(obj) for obj in self.db.session.new})
            return original_flush(*args, **kwargs)

        with patch.object(self.db.session, 'flush', side_effect=capture_pending_objects):
            response = self.post_ajax(self.product_data())

        self.assertEqual(response.status_code, 201)
        self.assertIn(Producto, flush_pending_types[0])
        self.assertNotIn(InventarioSede, flush_pending_types[0])

    def test_duplicate_id_returns_conflict_without_overwriting_existing_product(self):
        response = self.post_ajax(self.product_data(id_producto='P1'))
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.get_json()['errors']['id_producto'], 'Ya existe un producto con ese ID.')
        with self.app.app_context():
            from database import Producto
            self.assertEqual(self.db.session.get(Producto, 'P1').nombre_producto, 'Producto existente')

    def test_database_write_error_returns_json_instead_of_html(self):
        from sqlalchemy.exc import SQLAlchemyError
        with patch.object(self.db.session, 'commit', side_effect=SQLAlchemyError('write failed')):
            response = self.post_ajax(self.product_data())
        self.assertEqual(response.status_code, 500)
        self.assertEqual(response.get_json()['message'], 'No se pudo guardar el producto en la base de datos. Inténtalo nuevamente.')

    def test_invalid_id_and_cost_are_rejected(self):
        for changes, expected_field in (
            ({'id_producto': 'BAD-ID'}, 'id_producto'),
            ({'id_producto': 'VALID1', 'costo_unitario': '-1'}, 'costo_unitario'),
            ({'id_producto': 'VALID2', 'costo_unitario': 'NaN'}, 'costo_unitario'),
        ):
            with self.subTest(changes=changes):
                response = self.post_ajax(self.product_data(**changes))
                self.assertEqual(response.status_code, 400)
                self.assertIn(expected_field, response.get_json()['errors'])

    def test_required_fields_and_length_limits_are_enforced(self):
        cases = (
            ({'id_producto': ''}, 'id_producto'),
            ({'id_producto': 'NAME1', 'nombre_producto': ''}, 'nombre_producto'),
            ({'id_producto': 'NAME2', 'nombre_producto': 'N' * 101}, 'nombre_producto'),
            ({'id_producto': 'AREA1', 'area': 'a' * 21}, 'area'),
            ({'id_producto': 'SUBAREA1', 'subarea': 's' * 51}, 'subarea'),
            ({'id_producto': 'UNIT1', 'unidad': 'u' * 51}, 'unidad'),
            ({'id_producto': 'STATE1', 'estado': ''}, 'estado'),
            ({'id_producto': 'COST1', 'costo_unitario': ''}, 'costo_unitario'),
        )
        for changes, expected_field in cases:
            with self.subTest(changes=changes):
                response = self.post_ajax(self.product_data(**changes))
                self.assertEqual(response.status_code, 400)
                self.assertIn(expected_field, response.get_json()['errors'])

    def test_non_ajax_save_renders_registered_product_summary(self):
        response = self.client.post(
            '/inventario',
            data=self.product_data(csrf_token='test-token'),
            follow_redirects=True,
        )
        self.assertEqual(response.status_code, 200)
        page = response.get_data(as_text=True)
        for value in ('Producto registrado exitosamente', 'NUEVO123', 'Harina integral',
                      'cocina', 'cocina_fria', 'kg', '2.50', 'Activo'):
            self.assertIn(value, page)
