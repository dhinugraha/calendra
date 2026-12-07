use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("events", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title");
            table.text("description").nullable();
            table.string("location").nullable();
            table.boolean("all_day").default(false);
            table.timestamp("start_at");
            table.timestamp("end_at").nullable();
            table.string("timezone").default("UTC");
            table.string("color").default("#9FE436");
            table.boolean("collect_rsvp").default(true);
            table.string("rrule").nullable();
            table.integer("views_count").default(0);
            table.timestamps();

            table.index(["user_id", "start_at"]);
        })
        .await
}
