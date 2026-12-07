use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("calendar_events", |table| {
            table.id();
            table.foreign_id("calendar_id").constrained().cascade_on_delete();
            table.string("title");
            table.text("description").nullable();
            table.string("location").nullable();
            table.boolean("all_day").default(false);
            table.timestamp("start_at");
            table.timestamp("end_at").nullable();
            table.string("timezone").default("UTC");
            table.string("color").default("#9FE436");
            table.string("rrule").nullable();
            table.timestamps();

            table.index(["calendar_id", "start_at"]);
        })
        .await
}
