# Prueba E2E del flujo completo desde el navegador (T8.01)
# Requisitos: backend y frontend corriendo, seed ejecutado.
# Instalar: pip install playwright  y luego  python -m playwright install chromium
# Ejecutar: python tests/e2e/flujo_e2e.py
import re, sys, datetime
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:5173"
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "capturas")
os.makedirs(OUT, exist_ok=True)
errores = []

def shot(page, path):
    page.wait_for_timeout(650)  # esperar a que terminen las animaciones
    page.screenshot(path=path)


def login(page, email):
    page.goto(BASE + "/login")
    page.get_by_label("Correo electrónico").fill(email)
    page.get_by_label("Contraseña").fill("Lab12345")
    page.get_by_role("button", name="Iniciar sesión").click()
    page.wait_for_url(BASE + "/")
    page.wait_for_selector(".stat")

def logout(page):
    page.get_by_role("button", name="Salir").click()
    page.wait_for_url("**/login")

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1366, "height": 850})
    page.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errores.append(str(e)))

    page.goto(BASE + "/login"); shot(page, path=f"{OUT}/01_login.png")
    # login fallido
    page.get_by_label("Correo electrónico").fill("alumno1@labcontrol.edu")
    page.get_by_label("Contraseña").fill("mala")
    page.get_by_role("button", name="Iniciar sesión").click()
    expect(page.locator(".alert-error")).to_contain_text("Credenciales incorrectas")
    shot(page, path=f"{OUT}/02_login_fallido.png")

    # ALUMNO solicita
    login(page, "alumno1@labcontrol.edu"); shot(page, path=f"{OUT}/03_dashboard_alumno.png")
    page.locator("nav").get_by_role("link", name="Inventario").click(); page.wait_for_selector("table")
    page.get_by_placeholder("Buscar por nombre").fill("Proyector"); page.wait_for_timeout(700)
    shot(page, path=f"{OUT}/04_inventario_filtro.png")
    page.locator("nav").get_by_role("link", name="Solicitar", exact=True).click(); page.wait_for_selector(".selector-item")
    page.locator(".selector-item", has_text="PRO-001").click()
    page.locator(".selector-item", has_text="CAB-001").click()
    manana = (datetime.datetime.now() + datetime.timedelta(days=2)).strftime("%Y-%m-%dT10:00")
    page.get_by_label("Fecha y hora estimada de devolución").fill(manana)
    page.get_by_label("Motivo / materia").fill("Exposición de Desarrollo Web")
    shot(page, path=f"{OUT}/05_solicitud_formulario.png")
    page.get_by_role("button", name="Enviar solicitud").click()
    page.wait_for_url("**/mis-prestamos")
    expect(page.locator(".alert-exito")).to_contain_text("pendiente de autorización")
    shot(page, path=f"{OUT}/06_solicitud_enviada.png")
    num = re.search(r"#(\d+)", page.locator(".alert-exito").inner_text()).group(1)
    # Ruta protegida por rol
    page.goto(BASE + "/admin"); expect(page.get_by_text("Acceso denegado")).to_be_visible()
    shot(page, path=f"{OUT}/07_acceso_denegado_alumno.png")
    logout(page)

    # DOCENTE autoriza
    login(page, "docente1@labcontrol.edu"); shot(page, path=f"{OUT}/08_dashboard_docente.png")
    page.get_by_role("link", name="Autorizaciones").click()
    card = page.locator(".loan-card", has_text=f"Préstamo #{num}")
    shot(page, path=f"{OUT}/09_autorizaciones_pendientes.png")
    card.get_by_role("button", name="Autorizar").click()
    expect(page.locator(".alert-exito")).to_contain_text("autorizada")
    logout(page)

    # ENCARGADO entrega y recibe
    login(page, "encargado@labcontrol.edu"); shot(page, path=f"{OUT}/10_dashboard_encargado.png")
    page.get_by_role("link", name="Entregas y devoluciones").click()
    card = page.locator(".loan-card", has_text=f"Préstamo #{num}")
    card.get_by_role("button", name="Registrar entrega").click()
    shot(page, path=f"{OUT}/11_confirmar_entrega.png")
    page.get_by_role("button", name="Confirmar entrega").click()
    expect(page.locator(".alert-exito")).to_contain_text("entregado")
    page.get_by_role("tab", name="Por recibir").click()
    card = page.locator(".loan-card", has_text=f"Préstamo #{num}")
    card.get_by_role("button", name="Registrar devolución").click()
    page.locator(".modal select").first.select_option("DANADO")
    page.get_by_role("button", name="Confirmar devolución").click()
    expect(page.locator(".alert-error")).to_contain_text("notaCondicion")  # nota obligatoria si hay daño
    page.locator(".modal textarea").fill("Lámpara del proyector parpadea")
    shot(page, path=f"{OUT}/12_registrar_devolucion.png")
    page.get_by_role("button", name="Confirmar devolución").click()
    expect(page.locator(".alert-exito")).to_contain_text("recibido")
    page.get_by_role("tab", name="Historial").click(); page.wait_for_timeout(400)
    shot(page, path=f"{OUT}/13_historial_encargado.png")
    logout(page)

    # ADMIN: inventario, auditoría
    login(page, "admin@labcontrol.edu"); shot(page, path=f"{OUT}/14_dashboard_admin.png")
    page.locator("nav").get_by_role("link", name="Inventario").click(); page.wait_for_selector("table")
    page.locator("select").nth(1).select_option("DANADO"); page.wait_for_timeout(700)
    shot(page, path=f"{OUT}/15_inventario_danados_admin.png")
    page.get_by_role("link", name="Administración").click(); page.wait_for_selector("table")
    shot(page, path=f"{OUT}/16_admin_usuarios.png")
    page.get_by_role("tab", name="Auditoría").click(); page.wait_for_timeout(700)
    shot(page, path=f"{OUT}/17_admin_auditoria.png")
    # Recargar mantiene la sesión
    page.reload(); page.wait_for_selector("table")
    b.close()

print("ERRORES CONSOLA:", errores)
print("FLUJO OK, préstamo", num)
