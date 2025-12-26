# REST API сервис для управления пользователями
**REST API сервис для управления пользователями** с аутентификацией JWT, ролевой моделью.

## Установить зависимости и запуск
npm install
npm run dev

dataPostman.json - скрипт для Postman 

## Настроить переменные окружения
Создайте .env 

```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/user_service
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
```

Отредактируйте .env файл 

## Запустить MongoDB локально
mongod

## Общая структура проекта

```bash
user-service/
├── src/
│   ├── config/          # Конфигурация приложения
│   ├── controllers/     # Обработчики запросов
│   ├── middleware/      # Промежуточное ПО
│   ├── models/          # Модели данных MongoDB
│   ├── routes/          # Маршрутизация
│   ├── services/        # Бизнес-логика
│   ├── types/           # TypeScript типы
│   ├── utils/           # Вспомогательные функции
│   ├── app.ts           # Настройка Express приложения
│   └── server.ts        # Точка входа
```

## Основные зависимости
npm install express mongoose bcryptjs jsonwebtoken dotenv cors
npm install -D typescript ts-node nodemon @types/node @types/express @types/cors @types/bcryptjs @types/jsonwebtoken @types/mongoose

## Дополнительные для разработки
npm install -D eslint prettier @typescript-eslint/eslint-plugin @typescript-eslint/parser
npm install helmet morgan
npm install -D @types/helmet @types/morgan

