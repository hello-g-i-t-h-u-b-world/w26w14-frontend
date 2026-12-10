import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Alert variant="destructive">
      <AlertTitle>문제가 발생했습니다</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        {message}
        {onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            다시 시도
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
