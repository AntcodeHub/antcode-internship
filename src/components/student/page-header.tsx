interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold font-heading tracking-tight text-gradient">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground text-lg mt-2 max-w-2xl">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
