CREATE TYPE public.cast_category AS ENUM ('actor','actress','videographer','photographer','cinematographer','director','producer','customer');

CREATE TABLE public.cast_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE,
  full_name text NOT NULL,
  category public.cast_category NOT NULL DEFAULT 'actor',
  profession text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  photo_url text,
  showreel_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.cast_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cast_members TO authenticated;
GRANT ALL ON public.cast_members TO service_role;

ALTER TABLE public.cast_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cast directory is public" ON public.cast_members FOR SELECT USING (true);
CREATE POLICY "Users insert own profile" ON public.cast_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON public.cast_members FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own profile" ON public.cast_members FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER cast_members_updated_at BEFORE UPDATE ON public.cast_members
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_cast_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.cast_members (user_id, full_name, category, profession, company, contact_email, city)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email,'@',1)),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'category',''),'actor')::public.cast_category,
    COALESCE(NEW.raw_user_meta_data->>'profession',''),
    COALESCE(NEW.raw_user_meta_data->>'company',''),
    COALESCE(NEW.email,''),
    COALESCE(NEW.raw_user_meta_data->>'city','')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created_cast
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_cast_user();

INSERT INTO public.cast_members (full_name, category, profession, company, contact_email, phone, city, bio, photo_url) VALUES
('Aarav Menon','actor','Lead Actor / Action','Silverframe Studios','aarav.menon@gmail.com','+91 98200 11223','Mumbai','Ten years in feature films, trained in stunt choreography and method acting.','https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80'),
('Sana Kapoor','actress','Lead Actress / Drama','Nova Pictures','sana.kapoor@gmail.com','+91 98111 55440','Delhi','Award-winning stage and screen performer specialising in intense character work.','https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80'),
('Diego Alvarez','cinematographer','Director of Photography','Lumen Collective','diego.alvarez@gmail.com','+1 310 555 0184','Los Angeles','Anamorphic specialist. Shot four indie features and 60+ commercials.','https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80'),
('Maya Fernandes','director','Feature Film Director','Redlight Films','maya.fernandes@gmail.com','+44 7700 900321','London','Character-led thrillers and documentaries. Two festival premieres in 2025.','https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80'),
('Tobias Lang','videographer','Event & Commercial Videographer','Langworks Media','tobias.lang@gmail.com','+49 151 2233 4455','Berlin','Fast-turnaround multi-cam shooter for brands, launches and live events.','https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800&q=80'),
('Iris Chen','photographer','Portrait & Still Photographer','Chen Studio','iris.chen.photo@gmail.com','+65 8123 4567','Singapore','On-set stills and cast portfolio portraits with a cinematic grade.','https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=800&q=80'),
('Nathan Cole','producer','Line Producer','Cole & Bright Productions','nathan.cole.prod@gmail.com','+1 646 555 0132','New York','Budgets, scheduling and crew for features between $1M and $12M.','https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80'),
('Priya Nair','customer','Casting Client / Brand Lead','Aurora Beverages','priya.nair.brand@gmail.com','+91 99400 22110','Bengaluru','Books talent and crew for national brand campaigns and film tie-ins.','https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=80');