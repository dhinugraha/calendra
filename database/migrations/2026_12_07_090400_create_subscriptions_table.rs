use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscriptions", |table| {
            table.id();
            table.foreign_id("calendar_id").constrained().cascade_on_delete();
            table.string("email");
            table.timestamp("subscribed_at");

            table.unique(["calendar_id", "email"]);
        })
        .await
}
