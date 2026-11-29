import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ThemeTransition from './ThemeTransition';
import { getProfile, getProfileImageUrl } from '../Services/Profile.js';
import { getUnreadNotifications } from '../Services/Notification.js';
import api from '../Services/api.js';

const DashboardNavbar = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!localStorage.getItem('token')) {
        setCurrentUser(null);
        return;
      }

      try {
        const profile = await getProfile();
        if (active) setCurrentUser(profile);
      } catch (error) {
        console.error('Failed to load navbar profile:', error);
      }
    };

    loadProfile();
    window.addEventListener('profile-updated', loadProfile);

    return () => {
      active = false;
      window.removeEventListener('profile-updated', loadProfile);
    };
  }, [location.pathname]);

  useEffect(() => {
    let active = true;

    const loadUnreadNotifications = async () => {
      if (!localStorage.getItem('token')) {
        setUnreadNotificationCount(0);
        return;
      }

      try {
        const unreadNotifications = await getUnreadNotifications();
        if (!Array.isArray(unreadNotifications)) {
          throw new Error('Unread notifications response must be an array.');
        }
        if (active) setUnreadNotificationCount(unreadNotifications.length);
      } catch (error) {
        console.error('Failed to load unread notifications:', error);
      }
    };

    loadUnreadNotifications();
    window.addEventListener('notifications-updated', loadUnreadNotifications);

    return () => {
      active = false;
      window.removeEventListener('notifications-updated', loadUnreadNotifications);
    };
  }, [location.pathname]);

  // =========================
  // SEARCH STATE
  // =========================

  const [searchQuery, setSearchQuery] = useState('');

  const [searchResults, setSearchResults] = useState({
    users: [],
    projects: []
  });

  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);


  // =========================
  // THEME STATE
  // =========================

  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  const [isAnimating, setIsAnimating] = useState(false);
  const [animationType, setAnimationType] = useState(null);
  const themeAnimationTimeouts = useRef([]);


  // =========================
  // SEARCH API
  // =========================

  useEffect(() => {

    if (!searchQuery.trim()) {

      setSearchResults({
        users: [],
        projects: []
      });

      setShowSearchResults(false);

      return;
    }

    const timer = setTimeout(async () => {

      try {

        setSearchLoading(true);

        const response = await api.get('/search', {
          params: { q: searchQuery },
        });
        const data = response.data;

        setSearchResults({
          users: data.users || [],
          projects: data.projects || []
        });

        setShowSearchResults(true);

      } catch (error) {

        console.error('Search error:', error);

        setSearchResults({
          users: [],
          projects: []
        });

      } finally {

        setSearchLoading(false);

      }

    }, 300);

    return () => clearTimeout(timer);

  }, [searchQuery]);


  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {

    localStorage.removeItem('token');

    navigate('/', { replace: true });

  };


  // =========================
  // DARK MODE
  // =========================

  // Keep the <html> class and the page background in sync with the toggle.
  // This makes the whole page black as soon as dark mode is switched on.
  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle('dark', darkMode);
    root.style.colorScheme = darkMode ? 'dark' : 'light';
    root.style.backgroundColor = darkMode ? '#000000' : '';
    document.body.style.backgroundColor = darkMode ? '#000000' : '';
  }, [darkMode]);

  useEffect(() => () => {
    themeAnimationTimeouts.current.forEach((timeout) =>
      window.clearTimeout(timeout)
    );
  }, []);

  const toggleDarkMode = () => {
    if (isAnimating) return;

    const newMode = !document.documentElement.classList.contains('dark');

    setAnimationType(newMode ? "moon" : "sun");
    setIsAnimating(true);
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    themeAnimationTimeouts.current = [
      window.setTimeout(() => {
        setDarkMode(newMode);
        localStorage.setItem('theme', newMode ? 'dark' : 'light');
      }, prefersReducedMotion ? 0 : 850),
      window.setTimeout(() => {
        setIsAnimating(false);
        setAnimationType(null);
      }, prefersReducedMotion ? 250 : 1400),
    ];

  };


  // =========================
  // NAVIGATION ITEMS
  // =========================

  const navItems = [

    {
      id: 'dashboard',
      label: 'Home',
      path: '/mainpage',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001 1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      )
    },

    {
      id: 'ideas',
      label: 'Ideas',
      path: '/ideas',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 18h6m-5 4h4m-3.5-8.5a6 6 0 119 0c-1.1 1.1-1.5 2.1-1.5 3.5h-6c0-1.4-.4-2.4-1.5-3.5z"
          />
        </svg>
      )
    },
    {
      id: 'projects',
      label: 'Workspace',
      path: '/project',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      )
    },

    {
      id: 'messages',
      label: 'Messages',
      path: '/messages',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      )
    },

    {
      id: 'connection',
      label: 'Network',
      path: '/connection',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      )
    },

    {
      id: 'notifications',
      label: 'Alerts',
      path: '/notifications',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
      )
    },

    {
      id: 'settings',
      label: 'Settings',
      path: '/playground',

      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 010 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31.826-2.37 2.37a1.724 1.724 0 001.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      )
    }

  ];


  return (

    <>

      <ThemeTransition
        type={animationType}
        isAnimating={isAnimating}
      />


      <nav className="
        app-navbar
        sticky
        top-0
        z-50
        border-b
        transition-colors
      ">

        <div className="
          max-w-7xl
          mx-auto
          flex
          items-center
          justify-between
          h-14
          px-4
          gap-4
        ">


          {/* ========================= */}
          {/* LOGO + SEARCH */}
          {/* ========================= */}

          <div className="flex items-center gap-3 shrink-0">

            <button
              onClick={() => navigate('/mainpage')}
              className="
                flex
                items-center
                gap-2
                dark:text-white
                text-slate-800
                hover:text-sky-700
                dark:hover:text-sky-300
                transition-colors
              "
            >

              <div className="
                w-8
                h-8
                rounded-lg
                bg-linear-to-tr
                from-sky-500
                to-teal-400
                flex
                items-center
                justify-center
                text-white
                font-bold
                text-lg
                shadow-sm
              ">
                C
              </div>

              <span className="
                text-lg
                font-bold
                text-slate-800
                tracking-tight
                dark:text-white
              ">
                Collabrix
              </span>

            </button>


            {/* ========================= */}
            {/* SEARCH */}
            {/* ========================= */}

            <div className="relative">

              {/* Search bar adapts to the active theme */}
              <div className="
                flex
                items-center
                navbar-search
                bg-slate-100
                dark:bg-zinc-800
                rounded-lg
                px-3
                py-1.5
                w-48
                sm:w-60
              ">

                <svg
                  className="w-4 h-4 text-slate-500 dark:text-zinc-300 mr-2 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                  />
                </svg>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (searchQuery.trim()) {
                      setShowSearchResults(true);
                    }
                  }}
                  placeholder="Search..."
                  className="
                    w-full
                    bg-transparent
                    outline-none
                    text-xs
                    text-slate-800
                    placeholder-slate-400
                    dark:text-white
                    dark:placeholder-zinc-400
                  "
                />

              </div>


              {/* ========================= */}
              {/* SEARCH RESULTS */}
              {/* ========================= */}

              {showSearchResults && (

                <div className="
                  absolute
                  top-11
                  left-0
                  w-80
                  bg-white
                  dark:bg-zinc-900
                  rounded-xl
                  shadow-xl
                  border
                  border-slate-200
                  dark:border-zinc-700
                  overflow-hidden
                  z-50
                ">


                  {/* LOADING */}

                  {searchLoading && (

                    <div className="
                      p-4
                      text-sm
                      text-slate-500
                      dark:text-slate-400
                    ">
                      Searching...
                    </div>

                  )}


                  {/* NO RESULTS */}

                  {!searchLoading &&
                    searchResults.users.length === 0 &&
                    searchResults.projects.length === 0 && (

                      <div className="
                        p-4
                        text-sm
                        text-slate-500
                        dark:text-slate-400
                      ">
                        No results found
                      </div>

                  )}


                  {/* ========================= */}
                  {/* PEOPLE */}
                  {/* ========================= */}

                  {!searchLoading &&
                    searchResults.users.length > 0 && (

                      <div>

                        <div className="
                          px-4
                          py-2
                          text-xs
                          font-semibold
                          text-slate-500
                          dark:text-slate-400
                          bg-slate-50
                          dark:bg-zinc-800
                        ">
                          People
                        </div>


                        {searchResults.users.map((user) => (

                          <button
                            key={user.id}
                            onClick={() => {

                              navigate(`/profile/${user.id}`);

                              setSearchQuery('');
                              setShowSearchResults(false);

                            }}

                            className="
                              w-full
                              flex
                              items-center
                              gap-3
                              px-4
                              py-3
                              text-left
                              hover:bg-slate-100
                              dark:hover:bg-zinc-800
                              transition-colors
                            "
                          >

                            <div className="
                              w-9
                              h-9
                              rounded-full
                              overflow-hidden
                              bg-slate-300
                              dark:bg-zinc-700
                              shrink-0
                            ">

                              {getProfileImageUrl(user) ? (

                                <img
                                  src={getProfileImageUrl(user)}
                                  alt={user.username}
                                  className="w-full h-full object-cover"
                                />

                              ) : (

                                <div className="
                                  w-full
                                  h-full
                                  flex
                                  items-center
                                  justify-center
                                  font-semibold
                                  text-slate-700
                                  dark:text-white
                                ">
                                  {user.username?.charAt(0).toUpperCase()}
                                </div>

                              )}

                            </div>


                            <div className="min-w-0">

                              <p className="
                                text-sm
                                font-semibold
                                text-slate-800
                                dark:text-white
                                truncate
                              ">
                                {user.fullName || user.username}
                              </p>

                              <p className="
                                text-xs
                                text-slate-500
                                dark:text-slate-400
                                truncate
                              ">
                                {user.headline || `@${user.username}`}
                              </p>

                            </div>

                          </button>

                        ))}

                      </div>

                  )}


                  {/* ========================= */}
                  {/* PROJECTS */}
                  {/* ========================= */}

                  {!searchLoading &&
                    searchResults.projects.length > 0 && (

                      <div>

                        <div className="
                          px-4
                          py-2
                          text-xs
                          font-semibold
                          text-slate-500
                          dark:text-slate-400
                          bg-slate-50
                          dark:bg-zinc-800
                        ">
                          Projects
                        </div>


                        {searchResults.projects.map((project) => (

                          <button
                            key={project.id}
                            onClick={() => {

                              navigate(`/project/${project.id}`);

                              setSearchQuery('');
                              setShowSearchResults(false);

                            }}

                            className="
                              w-full
                              flex
                              items-center
                              gap-3
                              px-4
                              py-3
                              text-left
                              hover:bg-slate-100
                              dark:hover:bg-zinc-800
                              transition-colors
                            "
                          >

                            <div className="
                              w-9
                              h-9
                              rounded-lg
                              bg-sky-100
                              dark:bg-zinc-700
                              flex
                              items-center
                              justify-center
                              shrink-0
                              text-lg
                            ">
                              📁
                            </div>


                            <div className="min-w-0">

                              <p className="
                                text-sm
                                font-semibold
                                text-slate-800
                                dark:text-white
                                truncate
                              ">
                                {project.title}
                              </p>

                              <p className="
                                text-xs
                                text-slate-500
                                dark:text-slate-400
                                truncate
                              ">
                                {project.techStack ||
                                  `by ${project.ownerUsername}`}
                              </p>

                            </div>

                          </button>

                        ))}

                      </div>

                  )}

                </div>

              )}

            </div>

          </div>


          {/* ========================= */}
          {/* CENTER NAVIGATION */}
          {/* ========================= */}

          <div className="flex items-center gap-1 sm:gap-2">

            {navItems.map((item) => {

              const isActive =
                location.pathname === item.path;

              return (

                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`
                    flex
                    flex-col
                    items-center
                    justify-center
                    px-3
                    h-14
                    transition-colors
                    ${
                      isActive
                        ? 'text-sky-700 border-b-2 border-sky-700 dark:text-white dark:border-white'
                        : 'text-slate-700 hover:text-sky-700 dark:text-white dark:hover:text-white'
                    }
                  `}
                >

                  <span className="relative inline-flex">
                    {item.icon}
                    {item.id === 'notifications' && unreadNotificationCount > 0 && (
                      <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white dark:ring-zinc-950">
                        {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                      </span>
                    )}
                  </span>

                  <span className="
                    text-[10px]
                    font-medium
                    mt-1
                    hidden
                    sm:block
                  ">
                    {item.label}
                  </span>

                </button>

              );

            })}

          </div>


          {/* ========================= */}
          {/* PROFILE / THEME / LOGOUT */}
          {/* ========================= */}

          <div className="
            flex
            items-center
            gap-2
            shrink-0
            border-l
            border-slate-200
            dark:border-zinc-700
            pl-3
          ">


            {/* PROFILE */}

            <button
              onClick={() => navigate('/profile')}
              className="
                flex
                flex-col
                items-center
                justify-center
                px-2
                text-slate-700
                hover:text-sky-700
                dark:text-white
                dark:hover:text-white
              "
            >

              <div className="
                w-6
                h-6
                rounded-full
                overflow-hidden
                bg-slate-800
                dark:bg-white
                text-white
                dark:text-black
                text-[11px]
                font-bold
                flex
                items-center
                justify-center
              ">
                {getProfileImageUrl(currentUser) ? (
                  <img
                    src={getProfileImageUrl(currentUser)}
                    alt={currentUser?.fullName || currentUser?.username || "My profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (currentUser?.fullName ||
                    currentUser?.name ||
                    currentUser?.username ||
                    "Me").charAt(0).toUpperCase()
                )}
              </div>

              <span className="
                text-[10px]
                font-medium
                mt-0.5
                hidden
                sm:block
              ">
                Me
              </span>

            </button>


            {/* ========================= */}
            {/* THEME TOGGLE */}
            {/* ========================= */}

            <button
              onClick={toggleDarkMode}
              disabled={isAnimating}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="
                relative
                w-9
                h-9
                overflow-hidden
                rounded-lg
                text-slate-700
                dark:text-white
                hover:bg-slate-100
                dark:hover:bg-zinc-800
                transition-colors
                duration-500
              "
            >

              {/* MOON */}

              <svg
                className={`
                  absolute
                  left-1/2
                  top-1/2
                  w-5
                  h-5
                  -translate-x-1/2
                  transition-all
                  duration-500
                  ease-in-out
                  ${
                    darkMode
                      ? "-translate-y-1/2 opacity-100"
                      : "translate-y-6 opacity-0"
                  }
                `}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M20.354 15.354A9.003 9.003 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />

              </svg>


              {/* SUN */}

              <svg
                className={`
                  absolute
                  left-1/2
                  top-1/2
                  w-5
                  h-5
                  -translate-x-1/2
                  transition-all
                  duration-500
                  ease-in-out
                  text-amber-400
                  ${
                    darkMode
                      ? "-translate-y-7 opacity-0"
                      : "-translate-y-1/2 opacity-100"
                  }
                `}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />

              </svg>

            </button>


            {/* LOGOUT */}

            <button
              onClick={handleLogout}
              title="Logout"
              className="
                p-1.5
                text-slate-700
                dark:text-white
                hover:text-red-600
                hover:bg-red-50
                dark:hover:bg-zinc-800
                dark:hover:text-white
                rounded-lg
                transition-colors
              "
            >

              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />

              </svg>

            </button>

          </div>

        </div>

      </nav>

    </>

  );
};

export default DashboardNavbar;