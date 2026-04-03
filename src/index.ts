

import index from "../public/index.html";

type WebSocketMessage = {
  channelId: string;
  xToken: string;
  session: Session;
  
};

type Session = {
    id: number;
    sessionId: string;
}



const server = Bun.serve
(
    {  // ← Este es el servidor principal
        port: 3100, //puerto
        routes: /// Rutas para servir archivos estáticos
        {
            '/': index, // Sirve el archivo index.html en la raíz
            
        },
    
      fetch(req, server) // Este manejador se llama para cada solicitud HTTP entrante
      { 

        const cookies = new Bun.CookieMap(req.headers.get('cookie')!); // Obtener cookies de la solicitud
        const channelId = new URL(req.url).searchParams.get('channelId') || '' // Obtener el channelId de los parámetros de la URL
        const xToken = cookies.get('X-token'); // Obtener el token JWT de las cookies
        const session = cookies.get('session') // Obtener la sesión de las cookies y parsearla como JSON
        ? JSON.parse(cookies.get('session')!) // Si la cookie de sesión existe, parsearla como JSON
        : {}; // Si no hay sesión, usar un objeto vacío


      

        //console.log ({channelId, xToken, session}); // Imprimir el channelId, token JWT y sesión en la consola
       
        if ( !xToken ) return; // Si no hay token JWT, no intentar actualizar a WebSocket
        if ( !session ) return;// Si no hay sesión, no intentar actualizar a WebSocket

        server.upgrade(req, { // Intentar actualizar a WebSocket
          data: 
          { 
            channelId: channelId,
            xToken: xToken,
            session: session
           }
         }); 
        return undefined; // Deja que el servidor maneje la respuesta de actualización
        // 1. Intentar actualizar a WebSocket
        //if (server.upgrade(req)) //upgrade intenta convertir la conexión HTTP en WebSocket
        //{ 
        //  return; // Si funciona, WebSocket toma el control
        //}
        // 2. Si no es WebSocket, responder normalmente
        //return new Response("Upgrade failed", { status: 404 });
      },
    
      websocket: 
        {

          data : {} as WebSocketMessage, // Puedes usar esto para almacenar datos relacionados con cada conexión WebSocket
          // ws es el cliente conectado
          message(ws, message: string) // Se recibe un mensaje de un websocket
          { 
           // console.log({ws});
           //ws.send(message.toUpperCase()); // Responder con el mensaje en mayúsculas
            ws.publish('general-chat', message); // Publicar el mensaje en el canal 'general-chat'
            ws.send(message); // Enviar el mensaje de vuelta al cliente que lo envió  
          }, 
      
          open(ws) //cuando un nuevo cliente se conecta
          {
              console.log("Nuevo cliente conectado");
              ws.subscribe('general-chat'); // Suscribirse a un canal específico
          }, 
      
      
          close(ws, code, message) // cuando un cliente se desconecta
          {
              console.log("Cliente desconectado", { code, message });
          }, 
      
          //drain(ws) {}, // El socket está listo para recibir más datos.
        }, // handlers
    }
);

console.log(`Servidor WebSocket iniciado en ws://localhost:3000 ${server.url}`);