export default async function handler(req, res) {
  try {
    // Usar la API pública de PyDolarVenezuela
    const response = await fetch('https://pydolarvenezuela-api.vercel.app/api/v1/dollar?page=bcv');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    // La API devuelve un objeto con los monitores. BCV suele tener clave 'bcv' o 'oficial'
    // De acuerdo a la documentación actual, la respuesta tiene { monitors: { ... } }
    
    let rate = 0;
    if (data && data.monitors && data.monitors.bcv) {
        rate = data.monitors.bcv.price;
    } else if (data && data.price) {
        rate = data.price;
    } else {
        rate = 36.5; // Fallback aproximado
    }

    res.status(200).json({ rate });
  } catch (error) {
    console.error('Error fetching BCV rate:', error);
    // Fallback a una tasa por defecto en caso de error
    res.status(200).json({ rate: 36.5, error: 'Usando tasa fallback por error en API' });
  }
}
