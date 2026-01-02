# EG Demo Application

This is a full-stack web app I put together using .NET 9 and React. The main focus was building something secure - it's got JWT authentication, password hashing with BCrypt.
I am using Redis instead of a database for storage, which keeps things fast. I structured the backend using repository and unit of work patterns to keep the code clean and maintainable.
But I can defend EF Core as well and that is more then redis.
I can use clean architecture but I do not use it here. because I do not have a lot of time to manage things and make it more secure. and Also you did not mention time span for this demo project.
## What it does

The app has a login system where you can create an account and sign in. There are two types of users: regular users and admins. If you're an admin, you get access to a dashboard where you can see all registered users and manage them (change roles, delete accounts, that kind of thing).

Everything runs on Redis for storage, which keeps things fast. I structured the backend using repository and unit of work patterns to keep the code clean and maintainable.

## Running it locally
No envirnoment setup just 
You'll need Docker installed. Once you have that:

Then Run
docker-compose up --build

That's it. The command will build everything and start three containers: the backend API, the React frontend, and Redis.

After everything starts up:
- Frontend runs at http://localhost:5173
- Backend API is at http://localhost:5103
- In Memory Redis is on port 6379

## Using the app

When you first open it, you'll see a login page. Click "Create an Account" to register. Just pick a username, email, and password.

One thing to note: the first user you create won't be an admin automatically. If you want to test the admin features, you'll need to create at least two accounts. Then log in as one, and if you somehow get admin access (you might need to manually set it in Redis or register with role "Admin"), you can promote the other user through the dashboard.

## What's under the hood

Backend is .NET 9 with a Web API setup. Frontend uses React with TypeScript and Vite for the build tooling. Bootstrap handles the styling. Redis stores everything in memory for quick access. The whole thing is containerized with Docker so you don't have to worry about dependencies or configuration.

