import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { listProjects } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink } from "lucide-react";

export function ProjectPicker({
  projectId,
  onChange,
  title,
  icon,
  children,
}: {
  projectId?: string;
  onChange: (id: string) => void;
  title: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const listFn = useServerFn(listProjects);
  const { data: projects = [] } = useQuery({ queryKey: ["projects-all"], queryFn: () => listFn({ data: {} }) });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <div className="min-w-64">
          <Select value={projectId} onValueChange={onChange}>
            <SelectTrigger><SelectValue placeholder="Select a project…" /></SelectTrigger>
            <SelectContent>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name} · {p.country}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {children}
        {projectId && (
          <Link to="/apps/projects/$projectId" params={{ projectId }} className="ml-auto inline-flex items-center gap-1 text-sm text-primary hover:underline">
            Open project <ExternalLink className="h-3 w-3" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
