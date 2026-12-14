import type {
  ApiCalendar,
  ApiContent,
  ApiPaginatedResponse,
  ApiSection,
  Course,
  EmailPayload,
  EmailResult
} from './types';
import type { ProgramId } from './programs';
import { sectionNameToProgramId } from './programs';
import { mapContentToCourse } from './mappers';

// Variables de entorno
const API_BASE_URL =
  import.meta.env.PUBLIC_API_URL ?? 'https://demos.booksandbooksdigital.com.co/content-manager/back/api';

/**
 * Obtiene la URL actual del brochure de un contenido (curso).
 * Pensado para usarse en el navegador: así el enlace siempre apunta
 * al archivo vigente aunque el brochure se haya reemplazado después del build.
 * Retorna null si no hay brochure o hay un error.
 */
export async function fetchBrochureUrl(id: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/content/${id}`);
    if (!res.ok) return null;

    const json: { data: ApiContent } = await res.json();
    return json.data?.brochure_url || null;
  } catch (error) {
    console.error(`Error fetching brochure for content ${id}:`, error);
    return null;
  }
}

/**
 * Obtiene todas las secciones del proyecto y las mapea a su ProgramId correspondiente.
 * Las secciones que no tienen un programa asociado son ignoradas.
 */
export async function fetchSections(): Promise<Array<{ id: number; program: ProgramId }>> {
  try {
    const res = await fetch(`${API_BASE_URL}/section`);
    if (!res.ok) return [];

    const json: ApiPaginatedResponse<ApiSection> = await res.json();
    return json.data
      .map((section) => {
        const program = sectionNameToProgramId[section.name.toLowerCase().trim()];
        return program ? { id: section.id, program } : null;
      })
      .filter(Boolean) as Array<{ id: number; program: ProgramId }>;
  } catch (error) {
    console.error('Error fetching sections:', error);
    return [];
  }
}

/**
 * Obtiene todos los contenidos (cursos) de una sección específica.
 * Solo trae contenidos no bloqueados.
 */
export async function fetchContentBySection(sectionId: number, program: ProgramId): Promise<Course[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/content/section/${sectionId}?&blocked=false`);
    if (!res.ok) return [];

    const json: ApiPaginatedResponse<ApiContent> = await res.json();
    return json.data.map((content) => mapContentToCourse(content, program));
  } catch (error) {
    console.error(`Error fetching content for section ${sectionId}:`, error);
    return [];
  }
}

/**
 * Obtiene un contenido (curso) por su ID.
 * También resuelve el programa al que pertenece consultando las secciones.
 * Retorna null si el contenido no existe o hay un error.
 */
export async function fetchContentById(id: string): Promise<{ content: ApiContent; program: ProgramId } | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/content/${id}`);
    if (!res.ok) return null;

    const json = await res.json();
    const content: ApiContent = json.data;

    const sections = await fetchSections();
    const section = sections.find((s) => s.id === content.section_id);
    const program = section?.program ?? 'CAPACITACION_DOCENTE';

    return { content, program };
  } catch {
    return null;
  }
}

/**
 * Obtiene todos los eventos del calendario.
 * Solo trae eventos no bloqueados.
 * Retorna una promesa que se resuelve con un array de objetos ApiCalendar o null si hay un error en el fetch
 * (para poder distinguir "sin eventos" de "no se pudo consultar").
 * @returns {Promise<ApiCalendar[] | null>}
 */
export async function fetchCalendarEvents(): Promise<ApiCalendar[] | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/calendar?blocked=false`);
    if (!res.ok) return null;

    const json: ApiPaginatedResponse<ApiCalendar> = await res.json();
    return json.data ?? [];
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return null;
  }
}

/**
 * Envia el formulario de contacto al endpoint POST
 * /api/email. Retorna un objeto EmailResult indicando el éxito o fracaso del envío.
 * En caso de error de conexión o respuesta no exitosa, retorna un mensaje de error genérico.
 * @param {EmailPayload} payload - Los datos del formulario a enviar.
 * @returns {Promise<EmailResult>} - El resultado del envío del correo.
 */
export async function fetchSendEmail(payload: EmailPayload): Promise<EmailResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      console.error('Error response from email endpoint:', await res.text());
      return { success: false, message: 'Error al enviar el correo' };
    }

    const { message } = await res.json();
    return { success: true, message };
  } catch {
    return { success: false, message: 'Error de conexión al enviar el correo' };
  }
}
