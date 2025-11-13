# ✅ TODO — Full‑Stack Task Managem## 📸 Screenshots

### Sign In Page
![Sign In Page](./screenshots/SignIn.png)
*Secure login with JWT authentication*

### Sign Up Page
![Sign Up Page](./screenshots/SignUp.png)
*User registration with password validation*

### Add Task
![Add Task](./screenshots/addTask.png)
*Add, edit, and delete tasks with due dates and time tracking*

### Dark Theme
![Todo App - Dark Mode](./screenshots/DarkTheme.png)
*Same functionality with a sleek dark interface*

### Analytics Dashboard
![Analytics Dashboard - Donut Chart](./screenshots/analytics.png)
*Real-time task status visualization (Completed, Pending, Overdue)*full-stack task management application built with React, Spring Boot, and MySQL.
Includes an interactive donut chart that visualizes task status — Completed, Pending, and Overdue — to provide instant productivity insights.

🔗 **GitHub Repository:** https://github.com/Reshma-murugan/todo-app

---

## ✨ Features

### 🧾 Core Functions
- ➕ Add new tasks
- ✏️ Edit or update existing tasks
- ❌ Delete tasks
- 📅 Track due dates and mark completion

### 🔐 Authentication
- User registration with Sign Up page
- Secure login with Sign In page
- JWT-based session management
- Password validation and error handling

### 📊 Analytics Dashboard
- Dynamic donut chart displaying task distribution:
  - ✅ Completed
  - 🕒 Pending
  - ⚠️ Overdue
- Real-time updates on every CRUD operation

### 🧠 Additional Highlights
- Responsive UI using React
- 🌓 Dark/Light theme toggle
- REST API integration with Spring Boot backend
- Persistent data storage in MySQL
- Error handling for invalid or missing inputs
- Clean, maintainable code structure

---


### Frontend
- **React 18** + **Vite** (fast dev server with HMR)
- Custom CSS for styling
- **Axios** for API calls
- **Recharts** for donut chart visualization
- React Router for navigation

### Backend
- **Spring Boot 3.x**
- **JPA / Hibernate** for ORM
- **MySQL 8.0+** for data persistence
- **Maven** for dependency management
- Spring Security & JWT (if authentication added)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 16+** and npm/yarn
- **Java 17+** (Spring Boot 3.x requirement)
- **MySQL 8.0+** running locally or remote
- **IntelliJ IDEA** or **VS Code**
- **Git**

---

## 🧩 Backend Setup

### 1. Clone the repository
```bash
git clone https://github.com/USERNAME/todo-app.git
cd todo-app
```

### 2. Configure MySQL
Open `todobackend/src/main/resources/application.properties` and update:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/todoapp
spring.datasource.username=your_mysql_username
spring.datasource.password=your_mysql_password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
```

### 3. Run the Spring Boot application

**Windows (PowerShell / CMD):**
```bash
cd todobackend
mvnw.cmd spring-boot:run
# Backend runs on http://localhost:8080
```

**Linux / macOS:**
```bash
cd todobackend
./mvnw spring-boot:run
```

Or open `TodobackendApplication.java` in IntelliJ and click **Run ▶️**.

---

## 💻 Frontend Setup

### 1. Navigate to frontend folder
```bash
cd frontend
npm install
```

### 2. Create environment file
```bash
# Windows (PowerShell)
echo "VITE_API_BASE_URL=http://localhost:8080/api" > .env

# macOS / Linux
echo "VITE_API_BASE_URL=http://localhost:8080/api" > .env
```

### 3. Start dev server
```bash
npm run dev
# Frontend runs on http://localhost:5173 (or check terminal for actual port)
```

Access the app at **http://localhost:5173/** in your browser.

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/todos` | Fetch all tasks |
| POST | `/api/todos` | Create new task |
| PUT | `/api/todos/{id}` | Update task |
| DELETE | `/api/todos/{id}` | Delete task |
| GET | `/api/todos/stats` | Get task statistics for donut chart |

**Example (Create Task):**
```bash
curl -X POST http://localhost:8080/api/todos \
  -H "Content-Type: application/json" \
  -d '{"text":"Learn React","dueDate":"2025-12-31T18:00:00Z"}'
```

---

## 📂 Project Structure

```
todo-app/
├── frontend/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── TodoInput.jsx
│   │   │   ├── TodoList.jsx
│   │   └── Analytics.jsx        # Donut chart component
│   ├── pages/                   # Page components
│   ├── context/                 # React Context (state management)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│   ├── public/                  # Static assets
│   ├── .env                     # Environment variables (git ignored)
│   ├── vite.config.js
│   └── package.json
│
├── todobackend/                 # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/todobackend/
│   │   │   │   ├── controller/  # REST endpoints
│   │   │   │   ├── model/       # JPA entities
│   │   │   │   ├── repository/  # Data access layer
│   │   │   │   ├── service/     # Business logic
│   │   │   │   ├── security/    # JWT & Security config
│   │   │   │   └── TodobackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/                # Unit tests
│   ├── pom.xml                  # Maven configuration
│   └── mvnw / mvnw.cmd          # Maven wrapper
│
├── .gitignore                   # Git ignore rules
├── README.md                    # This file
└── LICENSE                      # License (MIT recommended)
```

---

## 🧪 Testing

### Manual Testing
- Use **Postman** or **Thunder Client** (VS Code extension) to test API endpoints
- Test UI by creating, editing, deleting tasks in the browser

### Run Backend Unit Tests
```bash
cd todobackend

# Windows
mvnw.cmd test

# Linux / macOS
./mvnw test
```

---

## 🚀 Deployment

### Backend (Build & Package)
```bash
cd todobackend

# Windows
mvnw.cmd clean package

# Linux / macOS
./mvnw clean package

# Run JAR
java -jar target/todoapp-0.0.1-SNAPSHOT.jar
```

### Frontend (Build & Deploy)
```bash
cd frontend
npm run build
# Built files in frontend/dist
```

Deploy `dist/` folder to:
- **Netlify** (drag & drop)
- **Vercel** (GitHub integration)
- **GitHub Pages** (static hosting)
- Your own server (nginx, Apache, etc.)

---


## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature`
3. **Commit** changes: `git commit -m "Add your feature"`
4. **Push** to branch: `git push origin feature/your-feature`
5. **Open** a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** — see the LICENSE file for details.

---

## 👨‍💻 Author

**Reshma Murugan** — [GitHub Profile](https://github.com/Reshma-murugan)

Happy task managing! 🚀

