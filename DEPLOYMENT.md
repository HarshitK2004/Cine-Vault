# CineVault Deployment Guide

This guide covers deploying CineVault to various platforms.

## 🚀 Production Deployment

### Environment Setup

1. **Set production environment variables**
2. **Use production database (MongoDB Atlas recommended)**
3. **Configure proper CORS origins**
4. **Set secure JWT secrets**
5. **Enable HTTPS**

### Build for Production

```bash
# Build both frontend and backend
npm run build

# Or build individually
cd client && npm run build
cd server && npm run build
```

## 🌐 Platform-Specific Deployments

### Vercel (Frontend) + Railway (Backend)

**Frontend (Vercel):**
1. Connect your GitHub repository to Vercel
2. Set build command: `cd client && npm run build`
3. Set output directory: `client/dist`
4. Add environment variables in Vercel dashboard

**Backend (Railway):**
1. Connect your GitHub repository to Railway
2. Set start command: `cd server && npm start`
3. Add environment variables in Railway dashboard
4. Connect to MongoDB Atlas

### Netlify (Frontend) + Heroku (Backend)

**Frontend (Netlify):**
1. Connect repository to Netlify
2. Set build command: `cd client && npm run build`
3. Set publish directory: `client/dist`
4. Configure environment variables

**Backend (Heroku):**
1. Create Heroku app
2. Set buildpacks for Node.js
3. Configure environment variables
4. Deploy from GitHub

### Docker Deployment

**Create Dockerfiles:**

`server/Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

`client/Dockerfile`:
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Docker Compose:**
```yaml
version: '3.8'
services:
  frontend:
    build: ./client
    ports:
      - "3000:80"
    depends_on:
      - backend
  
  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/cinevault
    depends_on:
      - mongo
  
  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### AWS Deployment

**Using AWS Elastic Beanstalk:**
1. Install AWS CLI and EB CLI
2. Initialize Elastic Beanstalk application
3. Configure environment variables
4. Deploy using `eb deploy`

**Using AWS ECS:**
1. Build and push Docker images to ECR
2. Create ECS cluster and task definitions
3. Set up Application Load Balancer
4. Configure auto-scaling

## 🔒 Security Considerations

### Environment Variables
- Use strong, unique JWT secrets
- Never commit secrets to version control
- Use environment-specific configurations
- Rotate secrets regularly

### Database Security
- Use MongoDB Atlas with authentication
- Enable network access restrictions
- Use connection string with credentials
- Enable audit logging

### API Security
- Enable rate limiting
- Use HTTPS in production
- Implement proper CORS policies
- Add security headers with Helmet

### Frontend Security
- Sanitize user inputs
- Implement CSP headers
- Use HTTPS for all requests
- Validate all API responses

## 📊 Monitoring & Logging

### Application Monitoring
- Set up error tracking (Sentry)
- Monitor API performance
- Track user analytics
- Set up uptime monitoring

### Database Monitoring
- Monitor MongoDB performance
- Set up alerts for high usage
- Track query performance
- Monitor connection pools

### Infrastructure Monitoring
- Monitor server resources
- Set up alerts for downtime
- Track response times
- Monitor error rates

## 🔄 CI/CD Pipeline

### GitHub Actions Example

`.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm run install:all
      - run: npm run test
      - run: npm run lint

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway
        uses: railway-app/railway-action@v1
        with:
          api-token: ${{ secrets.RAILWAY_TOKEN }}

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

## 🚨 Troubleshooting

### Common Deployment Issues

**Build Failures:**
- Check Node.js version compatibility
- Verify all dependencies are installed
- Check for TypeScript errors
- Ensure environment variables are set

**Database Connection Issues:**
- Verify MongoDB connection string
- Check network access rules
- Ensure database user has proper permissions
- Test connection from deployment environment

**API Errors:**
- Check CORS configuration
- Verify API endpoints are accessible
- Check rate limiting settings
- Monitor server logs for errors

**Frontend Issues:**
- Verify API base URL is correct
- Check for build optimization issues
- Ensure static assets are served correctly
- Test in production environment

## 📈 Performance Optimization

### Backend Optimization
- Enable gzip compression
- Implement caching strategies
- Optimize database queries
- Use connection pooling

### Frontend Optimization
- Enable code splitting
- Optimize images and assets
- Implement lazy loading
- Use CDN for static assets

### Database Optimization
- Create proper indexes
- Optimize query patterns
- Use aggregation pipelines
- Monitor slow queries

## 🔧 Maintenance

### Regular Tasks
- Update dependencies
- Monitor security vulnerabilities
- Backup database regularly
- Review and rotate secrets
- Monitor performance metrics
- Update documentation

### Scaling Considerations
- Implement horizontal scaling
- Use load balancers
- Consider microservices architecture
- Implement caching layers
- Monitor resource usage

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [AWS Deployment Guide](https://aws.amazon.com/getting-started/)

Remember to test your deployment thoroughly before going live! 🎬✨
