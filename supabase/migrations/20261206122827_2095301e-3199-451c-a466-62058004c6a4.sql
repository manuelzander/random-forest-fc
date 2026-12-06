CREATE OR REPLACE FUNCTION public.merge_guest_to_player(p_guest_id uuid, p_player_id uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g public.guests%ROWTYPE; target_user uuid; live_count integer; archive_count integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to merge a guest'; END IF;
 SELECT * INTO g FROM public.guests WHERE id=p_guest_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Guest not found'; END IF;
 SELECT user_id INTO target_user FROM public.players WHERE id=p_player_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Player not found'; END IF;
 IF target_user IS NULL THEN RAISE EXCEPTION 'Connect the player to an account before merging; guest credit and history have not changed'; END IF;
 IF NOT public.has_role(auth.uid(), 'admin') AND target_user <> auth.uid() THEN RAISE EXCEPTION 'You can only claim guests into your own player'; END IF;
 IF g.claimed_by IS NOT NULL THEN RAISE EXCEPTION 'This guest has already been claimed'; END IF;
 PERFORM 1 FROM public.profiles WHERE user_id=target_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Target account has no credit profile'; END IF;
 IF EXISTS (SELECT 1 FROM public.games_schedule_signups a JOIN public.games_schedule_signups b ON a.game_schedule_id=b.game_schedule_id AND b.player_id=p_player_id WHERE a.guest_id=p_guest_id OR (a.is_guest AND a.guest_id IS NULL AND lower(regexp_replace(a.guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(g.name,'[^a-zA-Z0-9]','','g'))))
 OR EXISTS (SELECT 1 FROM public.archived_games_schedule_signups a JOIN public.archived_games_schedule_signups b ON a.game_schedule_id=b.game_schedule_id AND b.player_id=p_player_id WHERE a.guest_id=p_guest_id OR (a.is_guest AND a.guest_id IS NULL AND lower(regexp_replace(a.guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(g.name,'[^a-zA-Z0-9]','','g')))) THEN RAISE EXCEPTION 'Both identities signed up to the same game; resolve duplicate signups before merging'; END IF;
 UPDATE public.games_schedule_signups SET player_id=p_player_id, guest_id=NULL, guest_name=NULL, is_guest=false WHERE guest_id=p_guest_id OR (is_guest AND guest_id IS NULL AND lower(regexp_replace(guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(g.name,'[^a-zA-Z0-9]','','g')));
 GET DIAGNOSTICS live_count = ROW_COUNT;
 UPDATE public.archived_games_schedule_signups SET player_id=p_player_id, guest_id=NULL, guest_name=NULL, is_guest=false WHERE guest_id=p_guest_id OR (is_guest AND guest_id IS NULL AND lower(regexp_replace(guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(g.name,'[^a-zA-Z0-9]','','g')));
 GET DIAGNOSTICS archive_count = ROW_COUNT;
 UPDATE public.profiles SET credit=credit+g.credit WHERE user_id=target_user;
 UPDATE public.guests SET credit=0, claimed_by=target_user WHERE id=p_guest_id;
 RETURN json_build_object('success',true,'signups_transferred',live_count+archive_count,'credit_transferred',g.credit);
END; $$;
REVOKE ALL ON FUNCTION public.merge_guest_to_player(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.merge_guest_to_player(uuid,uuid) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.protect_identity_history() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_TABLE_NAME='players' THEN
  IF EXISTS (SELECT 1 FROM public.games_schedule_signups WHERE player_id=OLD.id) OR EXISTS (SELECT 1 FROM public.archived_games_schedule_signups WHERE player_id=OLD.id)
  OR EXISTS (SELECT 1 FROM public.games WHERE OLD.id=ANY(team1_players) OR OLD.id=ANY(team2_players) OR OLD.id=ANY(mvp_players) OR mvp_player=OLD.id OR bibs_player=OLD.id OR team1_captain=OLD.id OR team2_captain=OLD.id)
  OR EXISTS (SELECT 1 FROM public.archived_games WHERE OLD.id=ANY(team1_players) OR OLD.id=ANY(team2_players) OR OLD.id=ANY(mvp_players) OR mvp_player=OLD.id OR bibs_player=OLD.id OR team1_captain=OLD.id OR team2_captain=OLD.id)
  THEN RAISE EXCEPTION 'Cannot delete a player with game or financial history'; END IF;
 ELSE
  IF OLD.credit<>0 OR OLD.claimed_by IS NOT NULL OR EXISTS (SELECT 1 FROM public.games_schedule_signups WHERE guest_id=OLD.id OR (is_guest AND guest_id IS NULL AND lower(regexp_replace(guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(OLD.name,'[^a-zA-Z0-9]','','g')))) OR EXISTS (SELECT 1 FROM public.archived_games_schedule_signups WHERE guest_id=OLD.id OR (is_guest AND guest_id IS NULL AND lower(regexp_replace(guest_name,'[^a-zA-Z0-9]','','g'))=lower(regexp_replace(OLD.name,'[^a-zA-Z0-9]','','g')))) THEN RAISE EXCEPTION 'Cannot delete a guest with credit or signup history; merge into an account instead'; END IF;
 END IF;
 RETURN OLD;
END; $$;
REVOKE ALL ON FUNCTION public.protect_identity_history() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER protect_player_history BEFORE DELETE ON public.players FOR EACH ROW EXECUTE FUNCTION public.protect_identity_history();
CREATE TRIGGER protect_guest_history BEFORE DELETE ON public.guests FOR EACH ROW EXECUTE FUNCTION public.protect_identity_history();
GRANT UPDATE ON public.profiles TO authenticated;
CREATE POLICY "Admins can correct profile credit" ON public.profiles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));