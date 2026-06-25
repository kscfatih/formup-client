# FormUp PWA - Spor Salonu Yönetim Sistemi

Modern, responsive ve mobile-first Progressive Web App (PWA) olarak geliştirilmiş spor salonu yönetim ve antrenman takip uygulaması.

## 🚀 Özellikler

### Kullanıcı Rolleri

- **Salon Yöneticisi**: Salon, paket, öğrenci, eğitmen ve ders yönetimi
- **Eğitmen**: Öğrenci takibi, antrenman programı oluşturma, ders yönetimi
- **Öğrenci**: İnteraktif antrenman modu, yemek tarifleri, ders takvimi

### Teknik Özellikler

- ✅ Progressive Web App (PWA) - Offline çalışma ve kurulum
- ✅ Responsive tasarım - Mobil-öncelikli
- ✅ JWT Authentication - Güvenli kimlik doğrulama
- ✅ Real-time updates - TanStack Query ile
- ✅ Animasyonlar - Framer Motion
- ✅ Dark mode - Sistem tercihi
- ✅ Form validation - React Hook Form + Zod
- ✅ Toast notifications - Sonner

## 🛠️ Teknoloji Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/UI
- **State Management**: 
  - TanStack Query (Server state)
  - Zustand (Client state)
- **Forms**: React Hook Form + Zod
- **PWA**: @ducanh2912/next-pwa
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **Icons**: Lucide React

## 📦 Kurulum

### Gereksinimler

- Node.js 20+
- npm veya yarn

### Yerel Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Tarayıcıda aç: http://localhost:3000
```

### Environment Variables

`.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_API_URL=https://api.formupplus.com
NODE_ENV=development
```

## 🐳 Docker ile Deployment

### Docker Build

```bash
# Image oluştur
docker build -t formup-pwa .

# Container çalıştır
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.formupplus.com \
  formup-pwa
```

### Docker Compose ile

```bash
# Servisleri başlat
docker-compose up -d

# Logları görüntüle
docker-compose logs -f formup-pwa

# Servisleri durdur
docker-compose down
```

## 🌐 Nginx Configuration

Host Nginx ile reverse proxy yapılandırması:

```nginx
# Frontend (formupplus.com)
server {
    listen 80;
    server_name formupplus.com www.formupplus.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Backend API (api.formupplus.com)
server {
    listen 80;
    server_name api.formupplus.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 📱 PWA Özellikleri

### Install Prompt

Uygulama, kullanıcı mobil cihazda ise otomatik olarak "Ana Ekrana Ekle" istemi gösterir.

### Offline Support

- Görüntülenen veriler offline modda cache'te saklanır
- API istekleri başarısız olduğunda kullanıcı bilgilendirilir
- İnternet bağlantısı geri döndüğünde otomatik yeniden bağlanma

### Service Worker

Next-PWA ile otomatik olarak oluşturulan service worker:
- Static assets cache'leme
- API responses cache'leme
- Background sync

## 🎨 UI/UX Design

### Marka Renkleri

- Primary: `#24ded3` (Turkuaz)
- Secondary: `#49ecdb` (Açık Turkuaz)
- Accent: `#109fd3` (Mavi)
- Background: `#151c29` (Koyu Lacivert)

### Dark Mode

Varsayılan olarak dark mode aktiftir ve sistem tercihi ile uyumludur.

### Responsive Breakpoints

- Mobile: < 768px (Bottom navigation)
- Tablet: 768px - 1024px
- Desktop: > 1024px (Sidebar navigation)

## 🔥 Workout Player (WOW Feature)

Öğrenciler için interaktif antrenman deneyimi:

- Set bazında egzersiz takibi
- Gerçek zamanlı dinlenme süre sayacı
- Progress bar ile ilerleme gösterimi
- Animasyonlu geçişler
- Egzersiz tamamlama kutlaması

## 📊 API Integration

Backend Django REST API ile entegre:

### Authentication

```typescript
// Login
POST /api/token/
{ username, password }

// Refresh Token
POST /api/token/refresh/
{ refresh }

// User Profile
GET /api/user-profile/
```

### CRUD Operations

Tüm endpoint'ler için:
- `GET /api/{resource}/` - List
- `GET /api/{resource}/{id}/` - Detail
- `POST /api/{resource}/` - Create
- `PATCH /api/{resource}/{id}/` - Update
- `DELETE /api/{resource}/{id}/` - Delete

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Type checking
npm run type-check

# Linting
npm run lint
```

## 📈 Performance Optimizations

- Image optimization (Next.js Image)
- Code splitting per route
- Lazy loading components
- TanStack Query caching
- Service worker caching
- Gzip compression
- Static generation where possible

## 🔒 Security

- JWT token storage (localStorage)
- Automatic token refresh
- Protected routes (middleware)
- HTTPS only in production
- CORS configured
- Input sanitization (Zod)

## 📝 Scripts

```bash
npm run dev          # Geliştirme sunucusu
npm run build        # Production build
npm run start        # Production sunucusu
npm run lint         # ESLint
npm run type-check   # TypeScript kontrolü
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📄 License

Bu proje özel lisans altındadır. İzinsiz kullanım yasaktır.

## 👥 Team

- **Frontend**: Next.js + TypeScript
- **Backend**: Django REST Framework
- **DevOps**: Docker + Nginx

## 📞 Support

Sorularınız için: support@formupplus.com

---

**FormUp** - Modern Spor Salonu Yönetimi 💪
