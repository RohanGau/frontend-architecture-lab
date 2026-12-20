import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="mx-auto my-16 max-w-xl px-4">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>react-app</h1>
          </CardTitle>
          <CardDescription>
            React 19 + Vite, served from Cloudflare Workers static assets.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={() => setCount((c) => c + 1)}>
            Count is {count}
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
