-- Read only. Lists Ahbab who share a mobile number. No rows means there are no duplicates.
with k as (
  select id, name, phone, registered_on, registered_by, created_at, nullif(
  regexp_replace(regexp_replace(regexp_replace(
    translate(phone, '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'),
    '[^0-9]', '', 'g'), '^0*92([0-9]{10,})$', '\1'), '^0+', ''), '') as mobile
  from ahbab
)
select mobile, id, name, phone, registered_on, registered_by, created_at from k
where mobile in (select mobile from k where mobile is not null group by mobile having count(*) > 1)
order by mobile, created_at;
