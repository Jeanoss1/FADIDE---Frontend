// Entorno del despliegue en la nube (Escenario 5, Render):  ng build --configuration render
// __API_URL__ se reemplaza en el build de Render con la variable de entorno API_URL
// (ej.: https://sisco-api.onrender.com/sisco/api), de modo que la URL del backend no queda
// fija en el código y nunca apunta a localhost.
export const environment = {
    HOST: '__API_URL__',
    GOOGLE_CLIENT_ID: '101214051365-lblrf36bkjqnfu7nsc3r99sou4fbv6lf.apps.googleusercontent.com',
};
