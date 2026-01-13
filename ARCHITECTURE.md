# Arsitektur Sistem Velora Music API

## 3-Tier Architecture Diagram

Velora Music API mengimplementasikan arsitektur **3-Tier** yang memisahkan aplikasi menjadi tiga layer independen. Setiap tier memiliki tanggung jawab spesifik dan dapat di-scale secara terpisah, meningkatkan maintainability dan scalability sistem.

### Diagram 3-Tier Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION TIER (Tier 1)                    │
│                         User Interface                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │              React.js Front-End Application            │     │
│  │                                                         │     │
│  │  • Login & Register Pages                              │     │
│  │  • User Dashboard (Search Songs, API Key Management)   │     │
│  │  • Admin Dashboard (User & Analytics Management)       │     │
│  │  • Responsive UI dengan Glassmorphism Design           │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                   │
│  Technologies: React.js, React Router, Axios, CSS                │
│  Port: 3000 (Development)                                        │
│                                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/HTTPS Requests (REST API)
                         │ JSON Data Format
                         │
┌────────────────────────▼────────────────────────────────────────┐
│               APPLICATION / LOGIC TIER (Tier 2)                  │
│                      Business Logic                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │            Node.js + Express.js Server                 │     │
│  │                                                         │     │
│  │  Controllers:                                           │     │
│  │  • Authentication Logic (Login, Register, JWT)          │     │
│  │  • Song Management (Search, Track Views)               │     │
│  │  • API Key Management (Generate, Validate, Quota)      │     │
│  │  • Admin Operations (User Management, Analytics)       │     │
│  │                                                         │     │
│  │  Middleware:                                            │     │
│  │  • JWT Authentication                                   │     │
│  │  • API Key Validation                                   │     │
│  │  • Rate Limiting                                        │     │
│  │  • CORS & Security                                      │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                   │
│  Technologies: Node.js, Express.js, JWT, bcrypt                  │
│  Port: 5000 (Development)                                        │
│                                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ SQL Queries (Sequelize ORM)
                         │ CRUD Operations
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      DATA TIER (Tier 3)                          │
│                    Data Persistence                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                  MySQL Database                        │     │
│  │                                                         │     │
│  │  Tables:                                                │     │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │     │
│  │  │  users   │  │ api_keys │  │  songs   │            │     │
│  │  └──────────┘  └──────────┘  └──────────┘            │     │
│  │                                                         │     │
│  │  • users: User credentials & roles                     │     │
│  │  • api_keys: API keys dengan quota tracking            │     │
│  │  • songs: 8,772 lagu dengan metadata lengkap          │     │
│  │                                                         │     │
│  │  Relationships:                                         │     │
│  │  • users (1) ──< (N) api_keys                          │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                   │
│  Technologies: MySQL, Sequelize ORM                              │
│  Port: 3306                                                      │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

### Presentation Tier (Tier 1)

**Presentation Tier** adalah layer yang berinteraksi langsung dengan pengguna. Layer ini bertanggung jawab untuk menampilkan data dan menerima input dari user.

**Komponen Utama:**
- **React.js Application** - Single Page Application (SPA) yang responsif
- **User Interface Pages** - Login, Register, Dashboard, Admin Panel
- **Client-Side Routing** - React Router untuk navigasi
- **HTTP Client** - Axios untuk komunikasi dengan backend

**Tanggung Jawab:**
- Menampilkan data dalam format yang user-friendly
- Validasi input di sisi client
- Mengirim request ke Application Tier
- Menerima dan menampilkan response dari server
- Handling user interactions (click, form submit, dll)

**Karakteristik:**
- Berjalan di browser pengguna
- Stateless (tidak menyimpan data permanen)
- Komunikasi dengan Tier 2 via REST API
- Responsive design untuk berbagai device

---

### Application / Logic Tier (Tier 2)

**Application Tier** adalah layer yang mengandung business logic dan processing logic. Layer ini menjadi jembatan antara Presentation Tier dan Data Tier.

**Komponen Utama:**
- **Express.js Server** - Web server framework
- **Controllers** - Handle request & response logic
- **Middleware** - Authentication, validation, rate limiting
- **Business Logic** - API key generation, quota tracking, search logic

**Tanggung Jawab:**
- Memproses request dari Presentation Tier
- Menjalankan business rules dan validasi
- Autentikasi & autorisasi (JWT, API key)
- Berkomunikasi dengan Data Tier untuk CRUD operations
- Mengembalikan response ke Presentation Tier

**Business Logic Examples:**
- **Authentication**: Verify password, generate JWT token
- **API Key Management**: Generate unique key, track quota (35 views)
- **Song Search**: Filter berdasarkan title/artist/category
- **Rate Limiting**: Enforce 50 requests/day per API key
- **Admin Operations**: User management, analytics

**Karakteristik:**
- Berjalan di server
- Stateless (menggunakan JWT untuk session)
- Tidak tahu tentang UI details
- Tidak tahu tentang database implementation details

---

### Data Tier (Tier 3)

**Data Tier** adalah layer yang bertanggung jawab untuk penyimpanan dan pengambilan data. Layer ini mengelola database dan memastikan data integrity.

**Komponen Utama:**
- **MySQL Database** - Relational database management system
- **Sequelize ORM** - Object-Relational Mapping untuk abstraksi database
- **Database Tables** - users, api_keys, songs
- **Relationships** - Foreign keys & associations

**Tanggung Jawab:**
- Menyimpan data secara persisten
- Menjaga data integrity & consistency
- Menjalankan SQL queries (SELECT, INSERT, UPDATE, DELETE)
- Manage relationships antar tables
- Backup & recovery

**Database Schema:**
```
users (id, username, password, role, createdAt, updatedAt)
  │
  └──< api_keys (id, api_key, user_id, status, current_usage, createdAt, updatedAt)

songs (id, name, artist, category, album_name, track_popularity, ...)
```

**Karakteristik:**
- Berjalan di database server
- Persistent storage
- ACID compliance (Atomicity, Consistency, Isolation, Durability)
- Tidak tahu tentang business logic
- Diakses hanya oleh Application Tier

---

### Keuntungan 3-Tier Architecture

**1. Separation of Concerns**
- Setiap tier memiliki tanggung jawab yang jelas
- Mudah untuk maintenance dan debugging
- Developer bisa fokus pada satu tier

**2. Scalability**
- Setiap tier bisa di-scale secara independen
- Front-end bisa di-deploy ke CDN
- Back-end bisa di-scale horizontal dengan load balancer
- Database bisa di-scale dengan replication

**3. Reusability**
- Application Tier bisa digunakan oleh multiple clients (web, mobile, desktop)
- Business logic tidak perlu ditulis ulang
- API yang sama bisa digunakan berbagai platform

**4. Security**
- Database tidak diakses langsung dari client
- Business logic tersentralisasi di server
- Sensitive data (password, API keys) di-handle di server
- Multiple layers of security (JWT, API key, rate limiting)

**5. Maintainability**
- Perubahan di satu tier tidak mempengaruhi tier lain
- Mudah untuk testing (unit test per tier)
- Clear separation memudahkan onboarding developer baru

---

## 1. General Architecture Diagram

Velora Music API dibangun menggunakan arsitektur **Client-Server** dengan pemisahan yang jelas antara front-end dan back-end. Sistem ini mengadopsi pola **RESTful API** untuk komunikasi data dan menggunakan **JWT (JSON Web Token)** untuk autentikasi pengguna.

### Diagram Arsitektur

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT SIDE                              │
│                        (Front-End)                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   React.js   │  │  React Router│  │    Axios     │          │
│  │  Components  │  │  Navigation  │  │  HTTP Client │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │  User Interface Pages:                            │           │
│  │  • Login & Register                               │           │
│  │  • User Dashboard (Search, API Key Management)    │           │
│  │  • Admin Dashboard (User & Analytics Management)  │           │
│  └──────────────────────────────────────────────────┘           │
│                                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/HTTPS Requests
                         │ (REST API Calls)
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                         SERVER SIDE                              │
│                        (Back-End)                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Express.js  │  │  Middleware  │  │ Controllers  │          │
│  │   Server     │  │   Layer      │  │   Layer      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  Middleware Components:                                          │
│  • JWT Authentication                                            │
│  • API Key Validation                                            │
│  • Rate Limiting                                                 │
│  • CORS Configuration                                            │
│                                                                   │
│  API Endpoints:                                                  │
│  • /api/auth/* (Login, Register)                                │
│  • /api/songs/* (Search, Track View)                            │
│  • /api/admin/* (User Management, Analytics)                    │
│                                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ SQL Queries
                         │ (Sequelize ORM)
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      DATABASE LAYER                              │
│                      (MySQL Database)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Tables:                                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │  users  │  │api_keys │  │  songs  │  │  logs   │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                   │
│  • users: Data pengguna (username, password, role)               │
│  • api_keys: API keys dengan quota tracking                      │
│  • songs: Database 8,772 lagu dengan metadata lengkap           │
│  • logs: Activity logs untuk monitoring                          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Client Side (Front-End)

Front-end Velora Music API dibangun menggunakan **React.js** sebagai library utama untuk membangun user interface yang interaktif dan responsif. Aplikasi ini menggunakan pendekatan **Single Page Application (SPA)** yang memberikan pengalaman pengguna yang smooth tanpa reload halaman.

### Teknologi & Library

**Core Technologies:**
- **React.js v18** - Library JavaScript untuk membangun UI berbasis komponen
- **React Router v6** - Routing dan navigasi antar halaman
- **Axios** - HTTP client untuk komunikasi dengan backend API
- **Lucide React** - Icon library untuk elemen visual

**Styling:**
- **Vanilla CSS** - Custom styling dengan CSS variables
- **Glassmorphism Design** - Modern UI dengan efek blur dan transparansi
- **Responsive Layout** - Mendukung berbagai ukuran layar

### Struktur Komponen

```
src/
├── pages/
│   ├── Login.jsx          # Halaman autentikasi
│   ├── Register.jsx       # Halaman registrasi
│   ├── Dashboard.jsx      # Dashboard user (search & API key)
│   └── AdminDashboard.jsx # Dashboard admin
├── services/
│   └── api.js            # Axios instance & API configuration
└── index.css             # Global styles & CSS variables
```

### Fitur Utama

**1. Authentication Pages**
- Login dengan username/password
- Register dengan validasi role (user/admin)
- JWT token disimpan di localStorage
- Auto-redirect berdasarkan role

**2. User Dashboard**
- **Tutorial Tab**: Panduan lengkap penggunaan API
- **API Key Management Tab**: 
  - Generate API key (maksimal 5 keys)
  - Copy & manage active keys
  - Real-time quota tracking (35 views per key)
- **Search Songs Tab**:
  - Search berdasarkan title, artist, category
  - Display hasil dalam card layout
  - Modal detail lagu dengan analytics

**3. Admin Dashboard**
- User management (view all users)
- Revoke API keys
- View analytics & logs
- Monitor system usage

### State Management

Aplikasi menggunakan **React Hooks** untuk state management:
- `useState` - Local component state
- `useEffect` - Side effects & data fetching
- `useNavigate` - Programmatic navigation

### API Communication

Semua request ke backend menggunakan **Axios** dengan konfigurasi:
- Base URL: `http://localhost:5000/api`
- JWT token di header `Authorization: Bearer <token>`
- API key di header `x-api-key` untuk endpoint songs
- Error handling dengan try-catch

---

## Server Side (Back-End)

Back-end Velora Music API dibangun menggunakan **Node.js** dengan framework **Express.js**, mengadopsi arsitektur **MVC (Model-View-Controller)** untuk organisasi kode yang terstruktur dan mudah di-maintain.

### Teknologi & Library

**Core Technologies:**
- **Node.js v18+** - JavaScript runtime environment
- **Express.js v4** - Web application framework
- **MySQL** - Relational database management system
- **Sequelize ORM** - Object-Relational Mapping untuk database

**Security & Authentication:**
- **bcrypt** - Password hashing
- **jsonwebtoken (JWT)** - Token-based authentication
- **crypto** - API key generation
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variables management

### Struktur Direktori

```
backend/
├── models/
│   ├── user.model.js      # User schema & associations
│   ├── apiKey.model.js    # API Key schema dengan quota
│   └── song.model.js      # Song schema & metadata
├── controllers/
│   ├── auth.controller.js # Login & register logic
│   ├── songs.controller.js # Song search & tracking
│   └── admin.controller.js # Admin operations
├── routes/
│   ├── auth.routes.js     # /api/auth endpoints
│   ├── songs.routes.js    # /api/songs endpoints
│   └── admin.routes.js    # /api/admin endpoints
├── middleware/
│   ├── auth.middleware.js    # JWT verification
│   ├── apiKey.middleware.js  # API key validation
│   └── rateLimit.middleware.js # Rate limiting
├── config/
│   └── database.js        # Sequelize configuration
└── app.js                 # Express app initialization
```

### API Endpoints

**Authentication Routes (`/api/auth`)**
```
POST /api/auth/register  - Registrasi user baru
POST /api/auth/login     - Login & generate JWT token
```

**Songs Routes (`/api/songs`)**
```
GET  /api/songs              - Search songs (requires API key)
POST /api/songs/generate-key - Generate API key (requires JWT)
GET  /api/songs/my-keys      - Get user's API keys (requires JWT)
POST /api/songs/track-view   - Track song view & decrement quota
```

**Admin Routes (`/api/admin`)**
```
GET  /api/admin/users        - Get all users (admin only)
POST /api/admin/revoke-key   - Revoke API key (admin only)
GET  /api/admin/analytics    - Get system analytics (admin only)
```

### Middleware Layer

**1. Authentication Middleware (`auth.middleware.js`)**
- Verifikasi JWT token dari header
- Extract user data dari token
- Protect routes yang memerlukan login

**2. API Key Middleware (`apiKey.middleware.js`)**
- Validasi API key dari header `x-api-key`
- Check status key (active/revoked)
- Enforce rate limiting (50 requests/day per key)

**3. Rate Limiting Middleware**
- Limit requests per IP address
- Prevent abuse & DDoS attacks
- Configurable time window & max requests

### Database Models

**User Model**
```javascript
{
  id: INTEGER (PK, Auto Increment),
  username: STRING (Unique),
  password: STRING (Hashed with bcrypt),
  role: ENUM('user', 'admin'),
  createdAt: DATE,
  updatedAt: DATE
}
```

**API Key Model**
```javascript
{
  id: INTEGER (PK, Auto Increment),
  api_key: STRING (Unique, Generated with crypto),
  user_id: INTEGER (FK -> users.id),
  status: ENUM('active', 'revoked'),
  current_usage: INTEGER (Default: 0, Max: 35),
  createdAt: DATE,
  updatedAt: DATE
}
```

**Song Model**
```javascript
{
  id: INTEGER (PK, Auto Increment),
  name: STRING (Song title),
  artist: STRING,
  category: STRING (Genre),
  album_name: STRING,
  album_release_date: DATE,
  track_popularity: INTEGER (0-100),
  track_duration_ms: INTEGER,
  artist_followers: INTEGER,
  artist_genres: TEXT (JSON array),
  // ... metadata lainnya
}
```

### Business Logic

**1. User Registration & Login**
- Password di-hash menggunakan bcrypt (10 salt rounds)
- JWT token generated dengan expiry 24 jam
- Role-based access control (RBAC)

**2. API Key Management**
- Setiap user maksimal 5 active keys
- Key generated menggunakan `crypto.randomBytes(32)`
- Format: `vk_<random_hex_string>`
- Quota tracking per key (35 detail views)

**3. Song Search & Tracking**
- Search support: title, artist, category (case-insensitive)
- Pagination support (default 50 results)
- View tracking decrements `current_usage`
- Auto-block when quota reached (35/35)

**4. Admin Operations**
- View all users with their API key count
- Revoke API keys (change status to 'revoked')
- Analytics dashboard dengan total users, keys, songs

---

## Communication

Komunikasi antara client dan server menggunakan protokol **HTTP/HTTPS** dengan format data **JSON**. Sistem ini mengimplementasikan **RESTful API** principles untuk endpoint yang konsisten dan mudah dipahami.

### Communication Flow

**1. Authentication Flow**
```
Client                          Server                    Database
  │                               │                          │
  │  POST /api/auth/login         │                          │
  ├──────────────────────────────>│                          │
  │  { username, password }       │                          │
  │                               │  Query user              │
  │                               ├─────────────────────────>│
  │                               │  User data               │
  │                               │<─────────────────────────┤
  │                               │  Verify password         │
  │                               │  Generate JWT            │
  │  { token, user }              │                          │
  │<──────────────────────────────┤                          │
  │  Store token in localStorage  │                          │
  │                               │                          │
```

**2. API Key Generation Flow**
```
Client                          Server                    Database
  │                               │                          │
  │  POST /api/songs/generate-key │                          │
  ├──────────────────────────────>│                          │
  │  Header: Authorization: Bearer <JWT>                     │
  │                               │  Verify JWT              │
  │                               │  Check key count         │
  │                               ├─────────────────────────>│
  │                               │  Count active keys       │
  │                               │<─────────────────────────┤
  │                               │  Generate new key        │
  │                               │  Insert to database      │
  │                               ├─────────────────────────>│
  │  { api_key: "vk_..." }        │                          │
  │<──────────────────────────────┤                          │
  │                               │                          │
```

**3. Song Search Flow**
```
Client                          Server                    Database
  │                               │                          │
  │  GET /api/songs?title=Clouds  │                          │
  ├──────────────────────────────>│                          │
  │  Header: x-api-key: vk_...    │                          │
  │                               │  Validate API key        │
  │                               ├─────────────────────────>│
  │                               │  Check key status        │
  │                               │<─────────────────────────┤
  │                               │  Search songs            │
  │                               ├─────────────────────────>│
  │                               │  Song results            │
  │                               │<─────────────────────────┤
  │  [ { song1 }, { song2 }, ... ]│                          │
  │<──────────────────────────────┤                          │
  │                               │                          │
```

**4. Track View Flow (Quota Decrement)**
```
Client                          Server                    Database
  │                               │                          │
  │  POST /api/songs/track-view   │                          │
  ├──────────────────────────────>│                          │
  │  Header: x-api-key: vk_...    │                          │
  │                               │  Validate API key        │
  │                               ├─────────────────────────>│
  │                               │  Get current_usage       │
  │                               │<─────────────────────────┤
  │                               │  Check quota (< 35)      │
  │                               │  Increment usage         │
  │                               ├─────────────────────────>│
  │                               │  UPDATE current_usage++  │
  │                               │<─────────────────────────┤
  │  { remaining: 34 }            │                          │
  │<──────────────────────────────┤                          │
  │                               │                          │
```

### Request/Response Format

**Request Headers**
```http
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>        # For authenticated routes
x-api-key: <API_KEY>                     # For song search routes
```

**Success Response Format**
```json
{
  "data": { ... },
  "message": "Success message"
}
```

**Error Response Format**
```json
{
  "message": "Error description",
  "error": "Detailed error info"
}
```

### Security Measures

**1. Authentication & Authorization**
- JWT tokens dengan expiry time
- Password hashing dengan bcrypt
- Role-based access control (user/admin)
- Protected routes dengan middleware

**2. API Key Security**
- Unique key generation dengan crypto
- Status tracking (active/revoked)
- Per-key quota enforcement
- Rate limiting per IP & per key

**3. Data Validation**
- Input sanitization
- SQL injection prevention (Sequelize ORM)
- XSS protection
- CORS configuration

**4. Rate Limiting**
- 50 requests per day per API key
- IP-based rate limiting
- Prevent brute force attacks
- DDoS protection

### Error Handling

**HTTP Status Codes**
- `200 OK` - Request berhasil
- `201 Created` - Resource berhasil dibuat
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource tidak ditemukan
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

**Common Error Scenarios**
- Invalid credentials → 401
- Expired JWT token → 401
- Invalid API key → 401
- Quota exceeded (35/35) → 403
- Rate limit exceeded → 429
- Database connection error → 500

---

## Technology Stack Summary

### Front-End Stack
```
React.js v18
├── React Router v6 (Navigation)
├── Axios (HTTP Client)
├── Lucide React (Icons)
└── Vanilla CSS (Styling)
```

### Back-End Stack
```
Node.js v18+
└── Express.js v4
    ├── Sequelize ORM (Database)
    ├── MySQL (Database)
    ├── JWT (Authentication)
    ├── bcrypt (Password Hashing)
    ├── crypto (API Key Generation)
    └── CORS (Cross-Origin)
```

### Development Tools
- **npm** - Package manager
- **nodemon** - Auto-restart server
- **dotenv** - Environment variables
- **Vite** - Front-end build tool

---

## Deployment Architecture

```
Production Environment:
┌─────────────────────────────────────────┐
│         Load Balancer / Nginx           │
│         (Reverse Proxy & SSL)           │
└──────────────┬──────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
┌──────▼──────┐  ┌──────▼──────┐
│  Front-End  │  │  Back-End   │
│  (Static)   │  │  (Node.js)  │
│  Port 3000  │  │  Port 5000  │
└─────────────┘  └──────┬───────┘
                        │
                 ┌──────▼───────┐
                 │    MySQL     │
                 │   Database   │
                 │   Port 3306  │
                 └──────────────┘
```

### Environment Configuration

**Development**
- Front-end: `http://localhost:3000`
- Back-end: `http://localhost:5000`
- Database: `localhost:3306`

**Production**
- Front-end: Served as static files
- Back-end: Behind reverse proxy
- Database: Separate database server
- SSL/TLS encryption enabled

---

## REST API Endpoints

### Base URL

**Development Environment:**
```
http://localhost:5000/api
```

**Production Environment:**
```
https://your-domain.com/api
```

Semua endpoint API menggunakan base URL di atas sebagai prefix. Contoh lengkap URL:
- Development: `http://localhost:5000/api/auth/login`
- Production: `https://your-domain.com/api/auth/login`

---

### List of API Endpoints

Velora Music API memiliki **3 kategori utama** endpoint yang dikelompokkan berdasarkan fungsionalitas:

1. **Authentication Endpoints** (`/api/auth/*`) - Untuk registrasi dan login
2. **Songs Endpoints** (`/api/songs/*`) - Untuk pencarian lagu dan API key management
3. **Admin Endpoints** (`/api/admin/*`) - Untuk operasi admin

---

## 1. Authentication Endpoints

### POST /api/auth/register

**Deskripsi:** Mendaftarkan user baru ke dalam sistem.

**Method:** `POST`

**Authentication:** Tidak diperlukan (public endpoint)

**Request Body:**
```json
{
  "username": "string (required, unique)",
  "password": "string (required, min 6 characters)",
  "role": "string (optional, default: 'user', values: 'user' | 'admin')"
}
```

**Success Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "role": "user"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Username sudah digunakan
- `400 Bad Request` - Password terlalu pendek
- `500 Internal Server Error` - Database error

**Contoh Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "password123",
    "role": "user"
  }'
```

---

### POST /api/auth/login

**Deskripsi:** Login user dan mendapatkan JWT token untuk autentikasi.

**Method:** `POST`

**Authentication:** Tidak diperlukan (public endpoint)

**Request Body:**
```json
{
  "username": "string (required)",
  "password": "string (required)"
}
```

**Success Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "role": "user"
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Username tidak ditemukan
- `401 Unauthorized` - Password salah
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "password123"
  }'
```

**Notes:**
- Token yang diterima harus disimpan di client (localStorage/sessionStorage)
- Token berlaku selama 24 jam
- Token digunakan untuk mengakses protected endpoints

---

## 2. Songs Endpoints

### GET /api/songs

**Deskripsi:** Mencari lagu berdasarkan kriteria (title, artist, category).

**Method:** `GET`

**Authentication:** API Key (required)

**Headers:**
```http
x-api-key: your_api_key_here
```

**Query Parameters:**
```
title    (optional) - Cari berdasarkan judul lagu
artist   (optional) - Cari berdasarkan nama artis
category (optional) - Cari berdasarkan genre/kategori
```

**Success Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Blinding Lights",
    "artist": "The Weeknd",
    "category": "Pop",
    "album_name": "After Hours",
    "album_release_date": "2020-03-20",
    "track_popularity": 95,
    "track_duration_ms": 200040,
    "artist_followers": 85000000,
    "artist_genres": "[\"pop\", \"r&b\"]"
  },
  {
    "id": 2,
    "name": "Clouds",
    "artist": "NF",
    "category": "Hip-Hop",
    "album_name": "The Search",
    "album_release_date": "2019-07-26",
    "track_popularity": 78,
    "track_duration_ms": 212000,
    "artist_followers": 12000000,
    "artist_genres": "[\"hip hop\", \"rap\"]"
  }
]
```

**Error Responses:**
- `401 Unauthorized` - API key tidak valid atau tidak ada
- `403 Forbidden` - API key sudah di-revoke
- `429 Too Many Requests` - Rate limit exceeded (50 requests/day)
- `500 Internal Server Error` - Database error

**Contoh Request:**
```bash
# Cari semua lagu
curl -X GET http://localhost:5000/api/songs \
  -H "x-api-key: vk_abc123def456"

# Cari berdasarkan title
curl -X GET "http://localhost:5000/api/songs?title=Clouds" \
  -H "x-api-key: vk_abc123def456"

# Cari berdasarkan artist
curl -X GET "http://localhost:5000/api/songs?artist=Taylor Swift" \
  -H "x-api-key: vk_abc123def456"

# Cari berdasarkan category
curl -X GET "http://localhost:5000/api/songs?category=Pop" \
  -H "x-api-key: vk_abc123def456"

# Kombinasi multiple filters
curl -X GET "http://localhost:5000/api/songs?artist=The Weeknd&category=Pop" \
  -H "x-api-key: vk_abc123def456"
```

**Notes:**
- Search bersifat case-insensitive
- Jika tidak ada query parameter, akan return semua lagu (8,772 songs)
- Maksimal 50 requests per hari per API key
- Endpoint ini tidak mengurangi quota 35 views

---

### POST /api/songs/generate-key

**Deskripsi:** Generate API key baru untuk user yang sedang login.

**Method:** `POST`

**Authentication:** JWT Token (required)

**Headers:**
```http
Authorization: Bearer your_jwt_token_here
```

**Request Body:** Tidak ada

**Success Response (201 Created):**
```json
{
  "message": "API key generated successfully",
  "api_key": "vk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
}
```

**Error Responses:**
- `401 Unauthorized` - JWT token tidak valid atau expired
- `403 Forbidden` - User sudah memiliki 5 active keys (limit reached)
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X POST http://localhost:5000/api/songs/generate-key \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Setiap user maksimal 5 active API keys
- API key format: `vk_<32_random_hex_characters>`
- Setiap key memiliki quota 35 detail views
- Key bersifat permanent (tidak ada expiry) kecuali di-revoke

---

### GET /api/songs/my-keys

**Deskripsi:** Mendapatkan semua API keys milik user yang sedang login.

**Method:** `GET`

**Authentication:** JWT Token (required)

**Headers:**
```http
Authorization: Bearer your_jwt_token_here
```

**Success Response (200 OK):**
```json
[
  {
    "id": 1,
    "api_key": "vk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    "status": "active",
    "current_usage": 12,
    "createdAt": "2026-01-10T10:30:00.000Z"
  },
  {
    "id": 2,
    "api_key": "vk_z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4",
    "status": "active",
    "current_usage": 35,
    "createdAt": "2026-01-11T14:20:00.000Z"
  },
  {
    "id": 3,
    "api_key": "vk_m5n6o7p8q9r0s1t2u3v4w5x6y7z8a9b0",
    "status": "revoked",
    "current_usage": 20,
    "createdAt": "2026-01-09T08:15:00.000Z"
  }
]
```

**Error Responses:**
- `401 Unauthorized` - JWT token tidak valid atau expired
- `500 Internal Server Error` - Database error

**Contoh Request:**
```bash
curl -X GET http://localhost:5000/api/songs/my-keys \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Response include both active and revoked keys
- `current_usage` menunjukkan berapa kali detail view sudah digunakan (max: 35)
- Status bisa `active` atau `revoked`

---

### POST /api/songs/track-view

**Deskripsi:** Track detail view untuk lagu tertentu dan mengurangi quota API key.

**Method:** `POST`

**Authentication:** API Key (required)

**Headers:**
```http
x-api-key: your_api_key_here
```

**Request Body:**
```json
{
  "song_id": "integer (required)"
}
```

**Success Response (200 OK):**
```json
{
  "message": "View tracked successfully",
  "remaining_quota": 34
}
```

**Error Responses:**
- `401 Unauthorized` - API key tidak valid
- `403 Forbidden` - Quota sudah habis (35/35 views used)
- `403 Forbidden` - API key sudah di-revoke
- `404 Not Found` - Song ID tidak ditemukan
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X POST http://localhost:5000/api/songs/track-view \
  -H "x-api-key: vk_abc123def456" \
  -H "Content-Type: application/json" \
  -d '{
    "song_id": 1
  }'
```

**Notes:**
- Setiap call mengurangi 1 dari quota (max 35 views per key)
- Ketika quota habis (35/35), API key tidak bisa digunakan untuk track view
- User harus generate key baru jika quota habis
- Endpoint ini berbeda dengan `/api/songs` (search tidak mengurangi quota)

---

## 3. Admin Endpoints

### GET /api/admin/users

**Deskripsi:** Mendapatkan daftar semua user beserta jumlah API keys mereka.

**Method:** `GET`

**Authentication:** JWT Token (required) + Admin Role

**Headers:**
```http
Authorization: Bearer your_jwt_token_here
```

**Success Response (200 OK):**
```json
[
  {
    "id": 1,
    "username": "johndoe",
    "role": "user",
    "createdAt": "2026-01-10T10:30:00.000Z",
    "api_key_count": 3
  },
  {
    "id": 2,
    "username": "janedoe",
    "role": "user",
    "createdAt": "2026-01-11T14:20:00.000Z",
    "api_key_count": 5
  },
  {
    "id": 3,
    "username": "admin",
    "role": "admin",
    "createdAt": "2026-01-09T08:15:00.000Z",
    "api_key_count": 0
  }
]
```

**Error Responses:**
- `401 Unauthorized` - JWT token tidak valid atau expired
- `403 Forbidden` - User bukan admin
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X GET http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Hanya user dengan role `admin` yang bisa mengakses
- `api_key_count` menunjukkan total active keys per user

---

### POST /api/admin/revoke-key

**Deskripsi:** Revoke (nonaktifkan) API key tertentu.

**Method:** `POST`

**Authentication:** JWT Token (required) + Admin Role

**Headers:**
```http
Authorization: Bearer your_jwt_token_here
```

**Request Body:**
```json
{
  "api_key": "string (required)"
}
```

**Success Response (200 OK):**
```json
{
  "message": "API key revoked successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - JWT token tidak valid atau expired
- `403 Forbidden` - User bukan admin
- `404 Not Found` - API key tidak ditemukan
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X POST http://localhost:5000/api/admin/revoke-key \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "vk_abc123def456"
  }'
```

**Notes:**
- Hanya admin yang bisa revoke API key
- Setelah di-revoke, status berubah menjadi `revoked`
- Key yang sudah di-revoke tidak bisa digunakan lagi
- Revoke bersifat permanent (tidak bisa di-unrevo ke)

---

### GET /api/admin/analytics

**Deskripsi:** Mendapatkan analytics dan statistik sistem.

**Method:** `GET`

**Authentication:** JWT Token (required) + Admin Role

**Headers:**
```http
Authorization: Bearer your_jwt_token_here
```

**Success Response (200 OK):**
```json
{
  "total_users": 150,
  "total_api_keys": 420,
  "active_api_keys": 380,
  "revoked_api_keys": 40,
  "total_songs": 8772,
  "total_views_tracked": 12500
}
```

**Error Responses:**
- `401 Unauthorized` - JWT token tidak valid atau expired
- `403 Forbidden` - User bukan admin
- `500 Internal Server Error` - Server error

**Contoh Request:**
```bash
curl -X GET http://localhost:5000/api/admin/analytics \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Notes:**
- Hanya admin yang bisa mengakses analytics
- Data real-time dari database
- Berguna untuk monitoring sistem

---

## Summary Table: All Endpoints

| Method | Endpoint | Authentication | Description |
|--------|----------|----------------|-------------|
| POST | `/api/auth/register` | None | Registrasi user baru |
| POST | `/api/auth/login` | None | Login & get JWT token |
| GET | `/api/songs` | API Key | Search songs |
| POST | `/api/songs/generate-key` | JWT Token | Generate API key baru |
| GET | `/api/songs/my-keys` | JWT Token | Get user's API keys |
| POST | `/api/songs/track-view` | API Key | Track view & decrement quota |
| GET | `/api/admin/users` | JWT Token (Admin) | Get all users |
| POST | `/api/admin/revoke-key` | JWT Token (Admin) | Revoke API key |
| GET | `/api/admin/analytics` | JWT Token (Admin) | Get system analytics |

---

## Authentication Methods

### 1. JWT Token Authentication

**Untuk:** Protected user endpoints (generate-key, my-keys, admin endpoints)

**Header Format:**
```http
Authorization: Bearer <your_jwt_token>
```

**Cara Mendapatkan:**
- Login via `/api/auth/login`
- Token berlaku 24 jam
- Simpan di localStorage/sessionStorage

**Contoh:**
```javascript
// Simpan token setelah login
localStorage.setItem('token', response.data.token);

// Gunakan token untuk request
axios.get('/api/songs/my-keys', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

---

### 2. API Key Authentication

**Untuk:** Song search & track view endpoints

**Header Format:**
```http
x-api-key: <your_api_key>
```

**Cara Mendapatkan:**
- Generate via `/api/songs/generate-key` (requires JWT)
- Maksimal 5 keys per user
- Setiap key punya quota 35 views

**Contoh:**
```javascript
// Gunakan API key untuk search
axios.get('/api/songs?title=Clouds', {
  headers: {
    'x-api-key': 'vk_abc123def456'
  }
});
```

---

## Rate Limiting

**Per API Key:**
- 50 requests per day untuk search endpoint
- 35 total detail views (track-view) per key lifetime

**Per IP Address:**
- 100 requests per 15 minutes (global)

**Response ketika limit exceeded:**
```json
{
  "message": "Too many requests, please try again later",
  "retry_after": 900
}
```

---

## Error Response Format

Semua error response mengikuti format standar:

```json
{
  "message": "Human-readable error message",
  "error": "Technical error details (optional)"
}
```

**Common HTTP Status Codes:**
- `200 OK` - Request berhasil
- `201 Created` - Resource berhasil dibuat
- `400 Bad Request` - Invalid input/parameters
- `401 Unauthorized` - Missing/invalid authentication
- `403 Forbidden` - Insufficient permissions atau quota exceeded
- `404 Not Found` - Resource tidak ditemukan
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

