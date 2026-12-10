import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";

// Vercel Telemetry Modules
import { Analytics } from '@vercel/analytics/react';

// Top Header Component
import { TopHeader } from "./shared/top-header";

// Shared Components
import { Navbar } from "./shared/navbar";
import { Footer } from "./shared/footer";

// UI Components
import { ScrollToTop } from "./router/scrolltotop";

// Floating Components
import { BackToTop } from "./floating/backtotop";

// Popup
import { Popup } from './popup/popup'; // Ready whenever you choose to uncomment

// Page Imports
import HomePage from "./pages/Homepage";
import WhoWeAre from "./pages/Whoweare";
import Initiatives from "./pages/Initiatives";
import Impact from "./pages/Impact";
import { GetInvolved } from "./pages/Getinvolved";
import Resources from "./pages/Resources";
import Contact from "./pages/Contact";
import Donate from "./pages/Donate";

// Legal Imports
import PrivacyPolicy from "./legal/privacy-policy";
import CookiesPolicy from "./legal/cookies-policy";
import TermsAndCondition from "./legal/terms-and-conditions";

// System Imports
import NotFound from "./system/404-not-found";
import ComingSoon from "./system/coming-soon";
import Unsubscribe from "./subscribe/unsubscribe";

const MainLayout = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        width: "100%",
      }}
    >
      {/* Skip to main content — first focusable element for keyboard users */}
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          left: '-9999px',
          top: 'auto',
          width: 1,
          height: 1,
          overflow: 'hidden',
        }}
        onFocus={e => { e.currentTarget.style.left = '16px'; e.currentTarget.style.top = '16px'; e.currentTarget.style.width = 'auto'; e.currentTarget.style.height = 'auto'; e.currentTarget.style.zIndex = '9999'; e.currentTarget.style.padding = '8px 16px'; e.currentTarget.style.background = '#A62639'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderRadius = '4px'; }}
        onBlur={e => { e.currentTarget.style.left = '-9999px'; e.currentTarget.style.top = 'auto'; e.currentTarget.style.width = '1px'; e.currentTarget.style.height = '1px'; }}
      >
        Skip to main content
      </a>

      {/* The Popup will trigger on any page within this layout once uncommented */}
      <Popup delay={4000} />

      <Analytics/>

      {/* Sticky header wrapper — both bars freeze together */}
      <header style={{ position: 'sticky', top: 0, zIndex: 1100, width: '100%' }}>
        <TopHeader />
        <Navbar />
      </header>
      <ScrollToTop />

      <main id="main-content" style={{ flex: 1, width: "100%" }}>
        <Outlet />
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
};

/**
 * Router Configuration
 */
const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        path: "who-we-are",
        element: <WhoWeAre />,
      },
      {
        path: "initiatives",
        element: <Initiatives />,
      },
      {
        path: "impact",
        element: <Impact />,
      },
      {
        path: "get-involved",
        element: <GetInvolved />,
      },
      {
        path: "resources",
        element: <Resources />,
      },
      {
        path: "donate",
        element: <Donate />,
      },

      // UnSubscribe Routes
      {
        path: "unsubscribe",
        element: <Unsubscribe />,
      },

      // Coming Soon Routes
      {
        path: "founder",
        element: <ComingSoon />,
      },

      // Legal Routes
      {
        path: "privacy-policy",
        element: <PrivacyPolicy />,
      },
      {
        path: "cookies-policy",
        element: <CookiesPolicy />,
      },
      {
        path: "terms-and-conditions",
        element: <TermsAndCondition />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
