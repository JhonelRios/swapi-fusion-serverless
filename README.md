## API Endpoints

Base URL: `https://4jtbbfigb5.execute-api.us-east-1.amazonaws.com`

### 1. `POST /auth/token`
Genera un token de autenticación.

### 2. `GET /fusionados`
Obtiene la lista de elementos fusionados.

### 3. `POST /almacenar` (Protegido con Bearer Token JWT)
Almacena un nuevo elemento en la base de datos.  
**Body**: JSON con el contenido a almacenar.  
**Respuestas**:  
- `201`: Devuelve `id` y `createdAt` del elemento almacenado.  
- `400`: Si el cuerpo de la petición está vacío.

### 4. `GET /historial` (Protegido con Bearer Token JWT)
Obtiene el historial de elementos.  
**Query params opcionales**:  
- `limit` (número, por defecto `10`, máximo `100`)  
- `startKey` (clave para paginación, codificada en Base64)
