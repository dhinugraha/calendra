use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("calendars", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.text("description").nullable();
            table.string("color").default("#9FE436");
            table.integer("views_count").default(0);
            table.timestamps();

            table.index("user_id");
        })
        .await
}
