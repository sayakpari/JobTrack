import { Link } from 'react-router';
import { Compass } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <Card>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist."
        action={
          <Button as={Link} to="/">
            Go to dashboard
          </Button>
        }
      />
    </Card>
  );
}
