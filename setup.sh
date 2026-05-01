#!/bin/bash
# Setup script for Expense Tracker

echo "📦 Installing server dependencies..."
cd "/home/ovian/projects/Expense  Tracker/server" && npm install

echo ""
echo "📦 Installing client dependencies..."
cd "/home/ovian/projects/Expense  Tracker/client" && npm install

echo ""
echo "✅ All dependencies installed!"
echo ""
echo "📋 Next steps:"
echo "  1. Make sure PostgreSQL is running"
echo "  2. Update server/.env with your database credentials"
echo "  3. Run: cd server && npx prisma migrate dev --name init"
echo "  4. Run: cd server && npx prisma db seed"
echo "  5. Start server: cd server && npm run dev"
echo "  6. Start client: cd client && npm run dev"
echo "  7. Open http://localhost:5173"
echo ""
echo "🔐 Demo login: john@example.com / password123"
