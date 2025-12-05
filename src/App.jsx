import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import './App.css'
import Header from './project/Header'
import Footer from './project/Footer'
import { Provider, useTheme } from './context/Context' 
import useLoginState from './hooks/useLoginState'

import Lab2 from './pages/Lab2'
import Lab3 from './pages/Lab3'
import Lab4 from './pages/Lab4'
import Lab5 from './pages/Lab5'
import Lab6 from './pages/Lab6'
import Lab7 from './pages/Lab7'
import Lab8 from './pages/Lab8';

import Home from './pages/Home'
import About from './pages/About'
import AdminUsers from './pages/AdminUsers'
import AdminFeedbacks from './pages/AdminFeedbacks'

function AppContent() {
  const { isDark } = useTheme()
  const { isLoggedIn, user, login, logout } = useLoginState() 

  return (
    <div className={`app ${isDark ? 'dark' : 'light'}`}>
      <Header user={user} onLogout={logout}/>
      <div className="content-area">
        <Routes>
          <Route path="/" element={<Lab2 />} />
          <Route path="/lab2" element={<Lab2 />} />
          <Route path="/lab3" element={<Lab3 />} />
          <Route path="/lab4" element={<Lab4 />} />
          <Route path="/lab5" element={<Lab5 isLoggedIn={isLoggedIn} user={user} onLogin={login}/>} />
          <Route path="/lab6" element={<Lab6 />} />
          <Route path="/lab7" element={<Lab7 />} />
          <Route path="/lab8" element={<Lab8 />} />

          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/feedbacks" element={<AdminFeedbacks />} />
        </Routes>
      </div>
      <Footer user={user} onLogout={logout} />
    </div>
  )
}

function App() {
  return (
    <Provider>
      <AppContent />
    </Provider>
  )
}

export default App