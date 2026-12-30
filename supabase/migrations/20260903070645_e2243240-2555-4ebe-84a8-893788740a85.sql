CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

REVOKE EXECUTE ON FUNCTION public.bim_project_summary(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.calculate_evm(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.calculate_project_health(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.contracts_project_summary(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_primary_role(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_permission(uuid, text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_project_member(uuid, uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.recalc_cpm(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.resource_utilization(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.site_project_summary(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.project_health_dimensions(uuid) FROM anon;