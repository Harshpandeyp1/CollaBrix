import { useEffect } from 'react'
import Login from './Pages/Login'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'
import Landing from './Pages/Landing'
import './App.css'
import Mainpage from './Pages/Mainpage'
import ProfilePage from './Pages/Profilepage'
import Connection from './Pages/Connection'
import Notifications from './Pages/Notifications'
import Project from './Pages/Project'
import Messages from './Pages/Message'
import Playground from './Pages/Playground'
import PlaygroundDetail from './Pages/PlaygroundDetail'
import OtherProfile from './Pages/OtherProfile'
import Ideas from './Pages/Ideas'
import SavedIdeas from './Pages/SavedIdeas'
import SavedProjects from './Pages/SavedProjects'
import SharedItemPage from './Pages/SharedItemPage'
import Explore from './Pages/Explore'
import FooterInfo from './Pages/FooterInfo'
function App() {
 return (
   <BrowserRouter>
     <AppRoutes />
   </BrowserRouter>
 )
}

function RequireAuth() {
 return localStorage.getItem('token')
   ? <Outlet />
   : <Navigate to="/" replace />
}

function AppRoutes() {
 const { pathname } = useLocation()
 const isPublicPage = ["/", "/login", "/explore", "/reset-password"].includes(pathname.toLowerCase())
 const isAuthenticatedPage = !isPublicPage

 useEffect(() => {
   const darkMode = localStorage.getItem('theme') !== 'light'
   document.documentElement.classList.toggle('dark', darkMode)
   document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light'
 }, [isAuthenticatedPage])

 return (
   <div className={`min-h-screen text-slate-900 transition-colors dark:text-white ${isAuthenticatedPage ? "authenticated-texture" : "bg-[#FDFBD4] dark:bg-black"}`}>
     <Routes>
       <Route path="/" element={<Landing />} />
       <Route
         path="/explore"
         element={
           localStorage.getItem('token')
             ? <Navigate to="/Project" replace />
             : <Explore />
         }
       />
       <Route path="/login" element={<Login />} />
       <Route path="/reset-password" element={<Login />} />
       <Route element={<RequireAuth />}>
         <Route path="/mainpage" element={<Mainpage />} />
         <Route path="/ideas" element={<Ideas />} />
         <Route path="/saved-ideas" element={<SavedIdeas />} />
         <Route path="/ideas/:itemId" element={<SharedItemPage itemType="IDEA" />} />
         <Route path="/saved-projects" element={<SavedProjects />} />
         <Route path="/Profile" element={<ProfilePage />} />
         <Route path="/Connection" element={<Connection />} />
         <Route path="/notification" element={<Navigate to="/notifications" replace />} />
         <Route path="/notifications" element={<Notifications />} />
         <Route path="/Project" element={<Project />} />
         <Route path="/Messages" element={<Messages />} />
         <Route path="/posts/:itemId" element={<SharedItemPage itemType="POST" />} />
         <Route path="/projects/:itemId" element={<SharedItemPage itemType="PROJECT" />} />
         <Route path="/Playground" element={<Playground />} />
         <Route path="/profile/:userId" element={<OtherProfile />} />
         <Route path="/playground/:projectId" element={<PlaygroundDetail />} />
         <Route path="/footer-info" element={<FooterInfo />} />
       </Route>
     </Routes>
   </div>
 )
}

export default App
