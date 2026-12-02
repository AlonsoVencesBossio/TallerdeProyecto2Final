document.addEventListener('click', (event) => {
	const button = event.target.closest('[data-target]');
	if (!button) {
		return;
	}

	const targetId = button.getAttribute('data-target');
	const target = document.getElementById(targetId);
	if (!target) {
		return;
	}
	if (target.classList.contains('inventory-edit-row')) hydrateInventoryRow(target);

	target.classList.toggle('is-hidden');
	if (target.id === 'inventory-create-panel') {
		target.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
});

const inventoryEditRowKey = 'inventory.editRowId';

function restoreInventoryScrollPosition() {
	const storedEditRowId = window.sessionStorage.getItem(inventoryEditRowKey);
	if (storedEditRowId) {
		window.sessionStorage.removeItem(inventoryEditRowKey);
		const editRow = document.getElementById(storedEditRowId);
		if (editRow) {
			const anchorRow = editRow.previousElementSibling || editRow;
			window.requestAnimationFrame(() => {
				anchorRow.scrollIntoView({ behavior: 'auto', block: 'center' });
			});
			return;
		}
	}
}

window.history.scrollRestoration = 'manual';
window.addEventListener('load', restoreInventoryScrollPosition);

document.addEventListener('submit', (event) => {
	const form = event.target;
	if (!(form instanceof HTMLFormElement)) {
		return;
	}

	if (form.classList.contains('edit-row-form')) {
		const editRow = form.closest('.inventory-edit-row');
		if (editRow && editRow.id) {
			window.sessionStorage.setItem(inventoryEditRowKey, editRow.id);
		}
	}
}, true);

const areaOptions = window.INVENTORY_AREA_OPTIONS || {
	cocina: ['cocina_caliente', 'cocina_fria', 'lavadero', 'mise_en_place'],
	sala: ['sala'],
};

function buildSubareaOptions(areaSelect, subareaSelect) {
	if (!areaSelect || !subareaSelect) {
		return;
	}

	const area = (areaSelect.value || 'cocina').toLowerCase();
	const options = areaOptions[area] || [];
	const current = (subareaSelect.dataset.current || '').toLowerCase();
	const previous = (subareaSelect.value || '').toLowerCase();
	const selected = options.includes(previous) ? previous : (options.includes(current) ? current : options[0] || '');

	subareaSelect.innerHTML = '';
	if (options.length === 0) {
		const option = document.createElement('option');
		option.value = '';
		option.textContent = 'Primero crea subareas';
		option.disabled = true;
		option.selected = true;
		subareaSelect.appendChild(option);
		return;
	}
	for (const optionValue of options) {
		const option = document.createElement('option');
		option.value = optionValue;
		option.textContent = optionValue;
		if (optionValue === selected) {
			option.selected = true;
		}
		subareaSelect.appendChild(option);
	}
}

function hydrateInventoryRow(row) {
	if (row.dataset.hydrated) return;
	const catalogs = window.INVENTORY_CATALOG || {};
	for (const select of row.querySelectorAll('[data-catalog]')) {
		const values = [...(catalogs[select.dataset.catalog] || [])];
		const current = select.dataset.current || '';
		if (current && !values.includes(current)) values.unshift(current);
		for (const value of values) {
			const option = document.createElement('option');
			option.value = value; option.textContent = value;
			select.appendChild(option);
		}
		if (current) select.value = current;
	}
	row.dataset.hydrated = '1';
	wireAreaSubareaSelectors(row);
}

function wireAreaSubareaSelectors(root = document) {
	const areaSelects = root.querySelectorAll('.area-select');
	for (const areaSelect of areaSelects) {
		const editRow = areaSelect.closest('.inventory-edit-row');
		if (editRow && !editRow.dataset.hydrated) continue;
		if (areaSelect.dataset.wired) continue;
		const targetId = areaSelect.dataset.subareaTarget;
		const subareaSelect = targetId ? document.getElementById(targetId) : null;
		if (!subareaSelect) {
			continue;
		}
		buildSubareaOptions(areaSelect, subareaSelect);
		areaSelect.dataset.wired = '1';
		areaSelect.addEventListener('change', () => buildSubareaOptions(areaSelect, subareaSelect));
	}
}

wireAreaSubareaSelectors();

const newProductForm = document.getElementById('product-form');

if (newProductForm) {
	const errorBox = document.getElementById('product-form-errors');
	const successBox = document.getElementById('product-form-success');
	const preview = document.getElementById('created-product-preview');
	const previewFields = document.getElementById('created-product-fields');
	const productIdInput = newProductForm.elements.id_producto;
	const areaInput = newProductForm.elements.area;
	const areaIdOutput = document.getElementById('new-product-area-id');
	const existingProductIds = new Set((window.INVENTORY_PRODUCT_IDS || []).map(String));

	function clearProductFeedback() {
		errorBox.classList.add('is-hidden');
		errorBox.replaceChildren();
		successBox.classList.add('is-hidden');
		successBox.textContent = '';
		for (const field of newProductForm.querySelectorAll('[aria-invalid="true"]')) {
			field.removeAttribute('aria-invalid');
		}
	}

	function showProductErrors(errors, message) {
		clearProductFeedback();
		const list = document.createElement('ul');
		for (const [fieldName, fieldMessage] of Object.entries(errors || {})) {
			const item = document.createElement('li');
			item.textContent = fieldMessage;
			list.appendChild(item);
			const field = newProductForm.elements.namedItem(fieldName);
			if (field && 'setAttribute' in field) {
				field.setAttribute('aria-invalid', 'true');
			}
		}
		errorBox.textContent = message || 'Revisa los campos indicados.';
		if (list.childElementCount) errorBox.appendChild(list);
		errorBox.classList.remove('is-hidden');
		const firstInvalid = newProductForm.querySelector('[aria-invalid="true"]');
		if (firstInvalid) firstInvalid.focus();
	}

	function renderCreatedProduct(product) {
		previewFields.replaceChildren();
		const values = [
			['ID del producto', product.id_producto],
			['Nombre', product.nombre_producto],
			['ID area', product.id_area || '-'],
			['Area', product.area || '-'],
			['Subarea', product.subarea || '-'],
			['Unidad', product.unidad || '-'],
			['Costo unitario', `S/ ${Number(product.costo_unitario).toFixed(2)}`],
			['Estado', product.estado || '-'],
		];
		for (const [label, value] of values) {
			const entry = document.createElement('div');
			const term = document.createElement('dt');
			const description = document.createElement('dd');
			term.textContent = label;
			description.textContent = value;
			entry.append(term, description);
			previewFields.appendChild(entry);
		}
		preview.classList.remove('is-hidden');
	}

	function updateAreaIdPreview() {
		areaIdOutput.textContent = areaInput.value.trim().toLowerCase() || 'Se completara desde el area';
	}

	newProductForm.addEventListener('input', (event) => {
		clearProductFeedback();
		if (event.target === areaInput) updateAreaIdPreview();
	});

	newProductForm.addEventListener('reset', () => {
		window.setTimeout(() => {
			clearProductFeedback();
			preview.classList.add('is-hidden');
			previewFields.replaceChildren();
			updateAreaIdPreview();
			const url = new URL(window.location.href);
			url.searchParams.delete('producto_creado');
			window.history.replaceState({}, '', url);
		}, 0);
	});

	newProductForm.addEventListener('submit', async (event) => {
		event.preventDefault();
		clearProductFeedback();

		const idProducto = productIdInput.value.trim();
		const nombreProducto = newProductForm.elements.nombre_producto.value.trim();
		const area = areaInput.value.trim();
		const subarea = newProductForm.elements.subarea.value.trim();
		const unidad = newProductForm.elements.unidad.value.trim();
		const costoValue = newProductForm.elements.costo_unitario.value.trim();
		const costo = Number(costoValue);
		const estado = newProductForm.elements.estado.value;
		const errors = {};

		if (!idProducto) errors.id_producto = 'El ID del producto es obligatorio.';
		else if (idProducto.length > 50 || !/^[a-zA-Z0-9]+$/.test(idProducto)) {
			errors.id_producto = 'Usa de 1 a 50 letras o numeros, sin espacios ni simbolos.';
		} else if (existingProductIds.has(idProducto)) {
			errors.id_producto = 'Ya existe un producto con ese ID.';
		}
		if (!nombreProducto) errors.nombre_producto = 'El nombre del producto es obligatorio.';
		else if (nombreProducto.length > 100) errors.nombre_producto = 'El nombre no puede superar 100 caracteres.';
		if (area.length > 20) errors.area = 'El area no puede superar 20 caracteres.';
		if (subarea.length > 50) errors.subarea = 'La subarea no puede superar 50 caracteres.';
		if (unidad.length > 50) errors.unidad = 'La unidad no puede superar 50 caracteres.';
		if (!costoValue || !Number.isFinite(costo) || costo < 0) {
			errors.costo_unitario = 'Ingresa un costo numerico valido mayor o igual a cero.';
		}
		if (!['Activo', 'Inactivo'].includes(estado)) errors.estado = 'Selecciona Activo o Inactivo.';
		for (const fieldName of ['stock_actual', 'punto_minimo']) {
			const value = newProductForm.elements[fieldName].value.trim();
			if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
				errors[fieldName] = 'Ingresa un valor numerico valido mayor o igual a cero.';
			}
		}

		if (Object.keys(errors).length) {
			showProductErrors(errors, 'Revisa los campos indicados antes de guardar.');
			return;
		}

		const submitButton = newProductForm.querySelector('[type="submit"]');
		submitButton.disabled = true;
		try {
			let response;
			try {
				response = await fetch(newProductForm.getAttribute('action') || window.location.href, {
					method: 'POST',
					headers: {
						'X-CSRFToken': window.CSRF_TOKEN || '',
						'X-Requested-With': 'XMLHttpRequest',
						'Accept': 'application/json',
					},
					body: new FormData(newProductForm),
				});
			} catch (error) {
				console.error('No se pudo conectar con el servidor.', error);
				showProductErrors({}, 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.');
				return;
			}

			const contentType = response.headers.get('content-type') || '';
			if (!contentType.includes('application/json')) {
				const responseUrl = new URL(response.url, window.location.href);
				if (response.redirected && responseUrl.pathname.endsWith('/login')) {
					showProductErrors({}, 'Tu sesión expiró. Inicia sesión nuevamente y vuelve a intentar.');
				} else if (response.status === 403) {
					showProductErrors({}, 'No tienes permiso para registrar productos.');
				} else {
					console.error('Respuesta inesperada al registrar producto.', response.status);
					showProductErrors(
						{},
						`El servidor respondió con un error (HTTP ${response.status}). Revisa los registros del servidor o inténtalo nuevamente.`
					);
				}
				return;
			}

			let result;
			try {
				result = await response.json();
			} catch (error) {
				console.error('El servidor devolvió una respuesta JSON inválida.', response.status, error);
				showProductErrors({}, `El servidor devolvió una respuesta inválida (HTTP ${response.status}).`);
				return;
			}
			if (!response.ok || !result.ok) {
				showProductErrors(result.errors || {}, result.message || 'No se pudo guardar el producto.');
				return;
			}
			successBox.textContent = result.message;
			successBox.classList.remove('is-hidden');
			existingProductIds.add(result.product.id_producto);
			renderCreatedProduct(result.product);
		} finally {
			submitButton.disabled = false;
		}
	});

	updateAreaIdPreview();
}
