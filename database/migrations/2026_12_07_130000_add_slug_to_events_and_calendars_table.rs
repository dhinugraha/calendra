use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("events", |table| {
            table.string("slug").nullable();
        })
        .await?;

    tx.schema()
        .alter("calendars", |table| {
            table.string("slug").nullable();
        })
        .await?;

    tx.query(
        "update events set slug = substr(md5(random()::text || id::text || clock_timestamp()::text), 1, 12) where slug is null",
    )
    .statement()
    .await?;

    tx.query(
        "update calendars set slug = substr(md5(random()::text || id::text || clock_timestamp()::text), 1, 12) where slug is null",
    )
    .statement()
    .await?;

    tx.schema()
        .alter("events", |table| {
            table.string("slug").change();
            table.unique(["slug"]);
        })
        .await?;

    tx.schema()
        .alter("calendars", |table| {
            table.string("slug").change();
            table.unique(["slug"]);
        })
        .await
}
