# Chat Application Frontend

A modern, responsive chat interface built with React and Vite. This client provides a real-time messaging experience with a focus on UI/UX and efficient state management.

---

## 🛠️ Tech Stack

- **Framework**: React.js (Vite)
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Real-time**: Socket.io-client
- **API Client**: Axios
- **Styling**: Vanilla CSS (Custom components)
- **Notifications**: React Hot Toast
- **Form/Files**: React Dropzone, Emoji Picker

---

## 📂 Structure

```text
frontend/
├── src/
│   ├── api/            # API services and Axios interceptors
│   ├── components/     # Reusable UI (Buttons, Inputs, Modals)
│   ├── hooks/          # Custom business logic hooks
│   ├── pages/          # Full page views (Login, Home, Profile)
│   ├── store/          # Zustand global state (Auth, Chat stores)
│   ├── chat.css        # Core chat layout styles
│   ├── index.css       # Global design tokens and resets
│   └── main.jsx        # Entry point
└── index.html          # HTML template
```

---

## ⚙️ Setup & Installation

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in this directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

3. **Development Mode:**
   ```bash
   npm run dev
   ```

---

## 🎨 UI Features

- **Real-time Synchronization**: Messages, typing states, and online status update instantly.
- **Dynamic Theming**: Smooth CSS transitions and a cohesive color palette.
- **Responsive Layout**: Sidebar and chat area optimized for all screen sizes.
- **Rich Interaction**: Emoji support, file previews, and infinite scroll for history.

---

## 📜 Available Scripts

- `npm run dev`: Start Vite development server.
- `npm run build`: Build production bundle.
- `npm run preview`: Preview production build locally.
- `npm run lint`: Run ESLint.
