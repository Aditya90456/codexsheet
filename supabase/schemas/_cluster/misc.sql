SELECT cron.schedule_in_database('mentorship-notify', '*/5 * * * *', '
    select net.http_post(
      url := ''https://ljotsavgkuluokfvlhdb.supabase.co/functions/v1/mentorship-notify'',
      body := ''{}''::jsonb,
      headers := ''{"Content-Type":"application/json"}''::jsonb,
      timeout_milliseconds := 9000
    );
  ', 'postgres', NULL, true);
