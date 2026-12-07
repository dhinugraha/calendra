use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("rsvps", |table| {
            table.id();
            table.foreign_id("event_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("email").nullable();
            table.enumeration("status", ["yes", "maybe", "no"]);
            table.integer("guests").default(0);
            table.text("note").nullable();
            table.timestamp("submitted_at");

            table.index("event_id");
        })
        .await
}
