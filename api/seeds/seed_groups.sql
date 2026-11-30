-- Moviety: ryhmien testidata
-- Käytetään vain paikallisessa testiympäristössä.
-- TestAdmin, TestUser1 ja TestUser2 on luotava ensin.

BEGIN;

DO $$
DECLARE
    seed RECORD;
    creator_id INTEGER;
    target_group_id INTEGER;
    member_id INTEGER;
BEGIN

    -- Tarkistetaan testikäyttäjät
    IF (
        SELECT COUNT(*)
        FROM public.users_db
        WHERE user_name IN (
            'TestAdmin',
            'TestUser1',
            'TestUser2'
        )
    ) <> 3 THEN
        RAISE EXCEPTION
            'Luo ensin TestAdmin, TestUser1 ja TestUser2.';
    END IF;

    -- Estetään samanaikaiset muutokset ryhmiin
    LOCK TABLE public.groups_db
        IN SHARE ROW EXCLUSIVE MODE;

    -- Luodaan testiryhmät
    FOR seed IN
        SELECT * FROM (VALUES
            (
                'Horror Movie Fans',
                'A community for horror and thriller movie lovers.',
                'public',
                'TestAdmin'
            ),
            (
                'Sci-Fi Universe',
                'Explore science fiction movies together.',
                'public',
                'TestAdmin'
            ),
            (
                'Comedy Club',
                'Discover and share the best comedies.',
                'public',
                'TestUser1'
            ),
            (
                'Nordic Cinema',
                'A community for Nordic movie enthusiasts.',
                'public',
                'TestUser1'
            ),
            (
                'LGBTQ+ Cinema',
                'Discover LGBTQ+ movies and stories.',
                'public',
                'TestUser2'
            ),
            (
                'Movie Night Oulu',
                'Private movie nights with friends.',
                'private',
                'TestAdmin'
            ),
            (
                'Action Movie Fans',
                'A community for action movie lovers.',
                'public',
                'TestAdmin'
            )
        ) AS s (
            group_name,
            description,
            visibility,
            creator
        )
    LOOP

        SELECT user_id INTO STRICT creator_id
        FROM public.users_db
        WHERE user_name = seed.creator;

        -- Luodaan ryhmä, jos sitä ei vielä ole
        INSERT INTO public.groups_db (
            group_name,
            group_description,
            group_visibility,
            group_createdby
        )
        SELECT
            seed.group_name,
            seed.description,
            seed.visibility,
            creator_id
        WHERE NOT EXISTS (
            SELECT 1
            FROM public.groups_db g
            WHERE g.group_name = seed.group_name
              AND g.group_createdby = creator_id
        );

        SELECT group_id INTO STRICT target_group_id
        FROM public.groups_db g
        WHERE g.group_name = seed.group_name
          AND g.group_createdby = creator_id;

        -- Lisätään perustaja ylläpitäjäksi
        INSERT INTO public.groupmembers_db (
            group_id,
            user_id,
            member_role
        )
        VALUES (
            target_group_id,
            creator_id,
            'admin'
        )
        ON CONFLICT (group_id, user_id)
        DO NOTHING;

    END LOOP;

    -- Lisätään muut ryhmien jäsenet
    FOR seed IN
        SELECT * FROM (VALUES
            ('Horror Movie Fans', 'TestAdmin', 'TestUser1'),
            ('Horror Movie Fans', 'TestAdmin', 'TestUser2'),
            ('Sci-Fi Universe', 'TestAdmin', 'TestUser1'),
            ('Comedy Club', 'TestUser1', 'TestUser2'),
            ('Nordic Cinema', 'TestUser1', 'TestUser2'),
            ('Movie Night Oulu', 'TestAdmin', 'TestUser1')
        ) AS s (
            group_name,
            creator,
            member_name
        )
    LOOP

        SELECT g.group_id INTO STRICT target_group_id
        FROM public.groups_db g
        JOIN public.users_db u
          ON u.user_id = g.group_createdby
        WHERE g.group_name = seed.group_name
          AND u.user_name = seed.creator;

        SELECT user_id INTO STRICT member_id
        FROM public.users_db
        WHERE user_name = seed.member_name;

        INSERT INTO public.groupmembers_db (
            group_id,
            user_id,
            member_role
        )
        VALUES (
            target_group_id,
            member_id,
            'member'
        )
        ON CONFLICT (group_id, user_id)
        DO NOTHING;

    END LOOP;

    RAISE NOTICE 'Ryhmien testidata lisätty.';

END $$;

COMMIT;