-- Estetään käyttäjän useat äänet samalle elokuvalle
ALTER TABLE public.groupvotes_db
ADD CONSTRAINT unique_group_movie_user_vote UNIQUE (group_id, movie_id, user_id);