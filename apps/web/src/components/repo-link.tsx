import { Button } from '@label-printer/ui-kit/button';
import { Github } from 'lucide-react';

const RepoLink = () => (
    <a
        href="https://github.com/cartaplassa/label-printer"
        target="_blank"
        rel="noopener"
    >
        <Button variant="outline">
            <Github />
        </Button>
    </a>
);

export default RepoLink;
