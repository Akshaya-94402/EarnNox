export default function StaticPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-app max-w-3xl py-12">
      <h1 className="section-title">{title}</h1>
      <div className="prose-sm mt-6 space-y-4 text-sm leading-relaxed text-navy-600 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-navy-900 [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </div>
  );
}
