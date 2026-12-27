import { Suspense } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Button } from '@/components/ui/button';
import { Layout } from './components/Layout';
import { OrderingProvider } from './components/ordering';
import { Page, ROUTES } from './pages/registry';

export function App() {
  return (
    <OrderingProvider>
      <Layout>
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Routes>
            {ROUTES.map((path) => (
              <Route key={path} path={path} element={<Page key={path} path={path} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </OrderingProvider>
  );
}

function NotFound() {
  return (
    <div className="plaster on-dark text-ivory">
      <div className="wrap grid min-h-[70vh] items-center gap-6 py-12 lg:grid-cols-2">
        <div>
          <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
            This bowl is empty
          </h1>
          <p className="mt-5 max-w-md text-xl">There’s no page at this address. The menu is still where you left it.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/menu">See the menu</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Go home</Link>
            </Button>
          </div>
        </div>
        <img src="/hero/tin-560.webp" alt="" width="560" height="560" className="mx-auto w-full max-w-md" />
      </div>
    </div>
  );
}
