-- =============================================================================
-- ENGLISH ADVENTURE ACADEMY — READ-ONLY NIGHTLY AVATAR TODO RPC
-- Run this once in Supabase Dashboard -> SQL Editor -> New Query -> Run.
--
-- Security guarantees:
--   * Reads ONLY public.classes row id = 'class-pixar-todo' (IDs & item IDs only;
--     zero pupil names, faces, or personal notes).
--   * Cannot read any other row/table and cannot write anything (STABLE).
--   * SECURITY DEFINER with fixed search_path = public, pg_catalog.
--   * Compares only the SHA-256 hash of p_key (the raw key lives ONLY locally
--     in _tmp/pixar-pets/.todo-key and is never in Git or website code).
--   * A wrong or empty key returns an empty JSON array '[]'.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.pixar_todo(p_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_expected_hash CONSTANT TEXT := 'fae21cf791cc0bedf1aafb06d9bf54c724291e7fffda9d768f8ccaeec5b0002b';
  v_given_hash TEXT;
  v_raw TEXT;
  v_parsed JSONB;
BEGIN
  IF p_key IS NULL OR length(p_key) = 0 THEN
    RETURN '[]'::jsonb;
  END IF;

  v_given_hash := encode(pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')), 'hex');
  IF v_given_hash <> v_expected_hash THEN
    RETURN '[]'::jsonb;
  END IF;

  SELECT description INTO v_raw
  FROM public.classes
  WHERE id = 'class-pixar-todo'
  LIMIT 1;

  IF v_raw IS NULL OR length(btrim(v_raw)) = 0 THEN
    RETURN '[]'::jsonb;
  END IF;

  BEGIN
    v_parsed := v_raw::jsonb;
  EXCEPTION WHEN OTHERS THEN
    RETURN '[]'::jsonb;
  END;

  IF jsonb_typeof(v_parsed) = 'array' THEN
    RETURN v_parsed;
  ELSIF jsonb_typeof(v_parsed) = 'object' AND jsonb_typeof(v_parsed -> 'items') = 'array' THEN
    RETURN v_parsed -> 'items';
  END IF;

  RETURN '[]'::jsonb;
END;
$$;

REVOKE ALL ON FUNCTION public.pixar_todo(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pixar_todo(TEXT) TO anon, authenticated;
