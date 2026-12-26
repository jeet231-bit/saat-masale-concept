import type { ReactNode } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { OrderingProvider } from './components/ordering';
import type { RoutePath } from './data/site';
import { About } from './pages/About';
import { Checkout } from './pages/Checkout';
import { Home } from './pages/Home';
import { Kitchen } from './pages/Kitchen';
import { Menu } from './pages/Menu';
import { Order } from './pages/Order';
import { Reserve } from './pages/Reserve';
import { Visit } from './pages/Visit';

const ROUTES: Record<RoutePath, ReactNode> = {
  '/': <Home />,
  '/menu': <Menu />,
  '/checkout': <Checkout />,
  '/order': <Order />,
  '/reserve': <Reserve />,
  '/about': <About />,
  '/visit': <Visit />,
  '/kitchen': <Kitchen />,
};

export function App() {
  return (
    <OrderingProvider>
      <Layout>
        <Routes>
          {Object.entries(ROUTES).map(([path, element]) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </OrderingProvider>
  );
}

function NotFound() {
  return (
    <div className="bg-turmeric">
      <div className="wrap grid min-h-[70vh] items-center gap-6 py-12 lg:grid-cols-2">
        <div>
          <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
            This bowl is empty
          </h1>
          <p className="mt-5 max-w-md text-xl">There’s no page at this address. The menu is still where you left it.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/menu" className="btn btn-order">
              See the menu
            </Link>
            <Link to="/" className="btn btn-line">
              Go home
            </Link>
          </div>
        </div>
        <img src="/hero/tin-560.webp" alt="" width="560" height="560" className="mx-auto w-full max-w-md" />
      </div>
    </div>
  );
}
