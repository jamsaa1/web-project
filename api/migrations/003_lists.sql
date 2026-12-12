\set ON_ERROR_STOP on

BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

SELECT pg_advisory_xact_lock(18472001);

SELECT EXISTS(
    SELECT 1
    FROM public.movie_schema_migrations
    WHERE version ='003_lists'
) AS already_applied \gset

\if :already_applied
    \echo '002_movie_reviews already applied; no changes.'

\else

    -- poista vanha foreign key
    ALTER TABLE public.listmovies_db
        DROP CONSTRAINT listmovies_db_list_id_fkey;

    -- luo uusi, jotta kokonaisen listan voi poistaa ilman, 
    -- että listan täytyy olla tyhjä
    ALTER TABLE public.listmovies_db
        ADD CONSTRAINT listmovies_db_list_id_fkey
            FOREIGN KEY (list_id)
        REFERENCES public.lists_db(list_id)
            ON DELETE CASCADE;

    INSERT INTO public.movie_schema_migrations (version)
    VALUES ('003_lists');

\endif

COMMIT;