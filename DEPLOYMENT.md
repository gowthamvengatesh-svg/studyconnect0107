# 🚀 Deployment Guide

## Option 1: Docker Compose (Recommended for Local/Dev)

```bash
# 1. Set your OpenAI API key (optional)
export OPENAI_API_KEY=your_key_here

# 2. Start all services
docker-compose up --build

# 3. Seed demo data
docker exec studyconnect-backend node src/utils/seed.js

# 4. Access the app at http://localhost
```

To stop:
```bash
docker-compose down
```

To stop and remove volumes:
```bash
docker-compose down -v
```

---

## Option 2: Manual Setup (Development)

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- OpenAI API key (optional)

### Backend
```bash
cd backend
npm install

# Create .env file (already included)
cp .env.example .env  # Edit with your values

# Start server
npm run dev

# Seed data
npm run seed
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Access at `http://localhost:5173`

---

## Option 3: Deploy to Render/Railway (Backend)

### Render
1. Create a new Web Service
2. Connect your GitHub repo
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && npm start`
5. Add environment variables:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (random string)
   - `OPENAI_API_KEY` (optional)
   - `NODE_ENV=production`
   - `CLIENT_URL` (your frontend URL)

### Railway
1. Create new project from GitHub repo
2. Add MongoDB plugin (or use Atlas)
3. Set environment variables
4. Deploy

---

## Option 4: Deploy Frontend to Vercel/Netlify

### Vercel
```bash
npm i -g vercel
cd frontend
vercel
```

### Netlify
```bash
cd frontend
npm run build
# Drag `dist` folder to Netlify deploy
```

**Important**: Update `VITE_API_URL` in frontend `.env` to point to your deployed backend.

---

## Option 5: Deploy to VPS (DigitalOcean, AWS, Linode)

### Using PM2 + Nginx

```bash
# On your server
sudo apt update && sudo apt install -y nodejs npm nginx mongodb

# Clone repo
git clone <your-repo>
cd studyconnect-ai

# Backend
cd backend
npm install --production
npm install -g pm2
pm2 start server.js --name studyconnect-api

# Frontend
cd ../frontend
npm install
npm run build
sudo cp -r dist/* /var/www/html/

# Nginx config
sudo nano /etc/nginx/sites-available/studyconnect
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
    
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/studyconnect /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# SSL with Certbot
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Environment Variables Reference

### Backend (.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for JWT signing |
| `OPENAI_API_KEY` | No | OpenAI API key (AI works in fallback mode without it) |
| `NODE_ENV` | No | `development` or `production` |
| `CLIENT_URL` | No | Frontend URL for CORS |

### Frontend (.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | No | Backend API URL (default: /api) |

---

## MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP (or `0.0.0.0/0` for all)
5. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/studyconnect
   ```

---

## Troubleshooting

### "Cannot connect to MongoDB"
- Check if MongoDB is running: `sudo systemctl status mongod`
- Verify connection string in `.env`
- Check IP whitelist in Atlas

### "CORS error"
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL exactly
- Include protocol (`http://` or `https://`)

### "Socket.io not working"
- Ensure WebSocket connections are not blocked by firewall
- Check nginx config includes WebSocket proxy headers

### "AI not responding"
- Check if `OPENAI_API_KEY` is set
- The app has a fallback mode that works without OpenAI
- Check rate limits on your OpenAI account

---

## Production Checklist

- [ ] Change default JWT_SECRET to a strong random string
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS (Let's Encrypt/Certbot)
- [ ] Set up MongoDB Atlas (not local MongoDB)
- [ ] Configure CORS properly
- [ ] Set up PM2 for process management
- [ ] Configure firewall (allow 80, 443, 5000)
- [ ] Set up log rotation
- [ ] Enable MongoDB backups
- [ ] Set up monitoring (UptimeRobot, etc.)

---

Need help? Open an issue on GitHub!
