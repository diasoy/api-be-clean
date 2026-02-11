# API Backend - Prisma v7 + Supabase PostgreSQL

Backend API menggunakan Node.js, Express, TypeScript, Prisma v7, dan PostgreSQL (Supabase).

## 📋 Prerequisites

- Node.js (v18 atau lebih tinggi)
- PostgreSQL Database (Supabase)
- npm atau yarn

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Database

Update file `.env` dengan connection string Supabase Anda:

```env
# Untuk migration dan operasi database
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"

# Untuk connection pooling di aplikasi
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

PORT=3000
NODE_ENV=development
```

**Cara mendapatkan connection string dari Supabase:**
1. Login ke [supabase.com](https://supabase.com)
2. Pilih project Anda
3. Klik "Settings" → "Database"
4. Salin "Connection string" dan "Direct connection string"

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Jalankan Migration

```bash
npm run prisma:migrate
# atau jika ada error, gunakan:
npx prisma migrate dev --name init
```

### 5. Seed Database dengan Data Dummy

```bash
npm run db:seed
```

## 🎯 Available Scripts

```bash
# Development
npm run dev              # Jalankan server dengan nodemon (auto-reload)

# Prisma Commands
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Jalankan migration
npm run prisma:studio    # Buka Prisma Studio (GUI database)
npm run db:seed          # Seed database dengan data dummy
npm run db:reset         # Reset database dan jalankan ulang migration

# Setup Lengkap (Generate + Migrate + Seed)
npm run setup            # Jalankan semua setup sekaligus
```

## 📊 Database Schema

### User
- `id`: String (CUID)
- `email`: String (unique)
- `name`: String
- `password`: String
- `role`: String (default: "user")
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Post
- `id`: String (CUID)
- `title`: String
- `content`: Text
- `published`: Boolean (default: false)
- `authorId`: String (foreign key → User)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Comment
- `id`: String (CUID)
- `content`: Text
- `postId`: String (foreign key → Post)
- `authorId`: String (foreign key → User)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Tag
- `id`: String (CUID)
- `name`: String (unique)
- `createdAt`: DateTime

## 🔌 API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Posts
- `GET /api/posts` - Get all posts (Query: ?published=true/false)
- `GET /api/posts/:id` - Get post by ID
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Comments
- `GET /api/comments` - Get all comments (Query: ?postId=xxx)
- `GET /api/comments/:id` - Get comment by ID
- `POST /api/comments` - Create new comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Tags
- `GET /api/tags` - Get all tags
- `GET /api/tags/:id` - Get tag by ID
- `POST /api/tags` - Create new tag
- `DELETE /api/tags/:id` - Delete tag

## 📝 Example API Usage

### Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "password123",
    "role": "user"
  }'
```

### Create Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Post",
    "content": "This is my first post content",
    "published": true,
    "authorId": "USER_ID_HERE",
    "tags": ["JavaScript", "Tutorial"]
  }'
```

### Get All Posts
```bash
curl http://localhost:3000/api/posts

# Get only published posts
curl http://localhost:3000/api/posts?published=true
```

### Create Comment
```bash
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Great post!",
    "postId": "POST_ID_HERE",
    "authorId": "USER_ID_HERE"
  }'
```

## 🎨 Data Dummy yang Tersedia

Setelah menjalankan seed, database akan berisi:
- **4 Users** (admin, editor, dan user biasa)
- **8 Tags** (JavaScript, TypeScript, React, Node.js, Prisma, Database, API, Tutorial)
- **6 Posts** (5 published, 1 draft)
- **10 Comments** tersebar di berbagai post

## 🛠️ Technologies

- **Node.js** - Runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma v7** - ORM dengan adapter PostgreSQL
- **PostgreSQL** - Database (Supabase)
- **pg** - PostgreSQL client untuk Node.js
- **@prisma/adapter-pg** - Adapter untuk Prisma v7

## 🔧 Troubleshooting

### Error: Can't reach database server
- Pastikan connection string Supabase sudah benar
- Cek apakah password sudah benar
- Pastikan IP Anda tidak diblokir oleh Supabase (cek di Project Settings → Database → Connection pooling)

### Error: relation does not exist
- Jalankan migration: `npm run prisma:migrate`
- Atau reset database: `npm run db:reset`

### Error: Prisma Client is not generated
- Jalankan: `npm run prisma:generate`

## 📚 Resources

- [Prisma v7 Documentation](https://www.prisma.io/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Express Documentation](https://expressjs.com/)

## 🤝 Contributing

Silakan buat pull request untuk improvement atau bug fixes.

## 📄 License

MIT
