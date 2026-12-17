# Exam Project — Библиотека

Учебное веб-приложение: регистрация, вход, проверка роли администратора и CRUD книг.

## Требования
- Node.js (рекомендуется актуальная LTS-версия, совместимая с Vite 8)
- npm
- Проект Firebase с включёнными Email/Password Authentication и Cloud Firestore

## Установка
1. Скопируйте `.env.example` в `.env`.
2. Заполните в `.env` значения веб-конфигурации Firebase.
3. Установите зависимости: `npm install`.
4. Запустите режим разработки: `npm run dev`.

## Сборка и запуск Express
```bash
npm run build
npm start
```
Откройте http://localhost:3000

## Настройка Firebase
1. В Firebase Console создайте проект и Web App.
2. В Authentication включите провайдер Email/Password.
3. Создайте Cloud Firestore.
4. В Firestore → Rules опубликуйте правила из `firestore.rules`.
5. Зарегистрируйте пользователя через приложение.
6. В Firestore откройте `users/{uid}` и вручную измените `role` с `user` на `admin`, чтобы выдать права администратора.