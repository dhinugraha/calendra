use laravel::console::{Console, command};
use laravel::model::{create, update};

use crate::models::User;

/// Create or promote a user to super admin, with a password for the separate admin login.
#[command("admin:create")]
pub async fn create_admin(
    /// Admin email address. Prompted for when omitted.
    #[arg(long)]
    email: Option<String>,
    /// Admin password. Prompted for when omitted.
    #[arg(long)]
    password: Option<String>,
    /// Admin display name, used only when the user doesn't exist yet.
    #[arg(long)]
    name: Option<String>,
    console: &mut Console,
) -> laravel::Result<()> {
    let email = match email {
        Some(email) => email,
        None => console.ask("Admin email address?").required(true).await?,
    };

    let password = match password {
        Some(password) => password,
        None => console.password("Choose a password").required(true).await?,
    };

    let mut user = match User::first_where(User::email.eq(&email)).await? {
        Some(user) => user,
        None => {
            let name = match name {
                Some(name) => name,
                None => console.ask("Admin name?").required(true).await?,
            };

            create!(User {
                name: &name,
                email: &email,
                email_verified_at: laravel::now(),
            })
            .await?
        }
    };

    update!(user {
        password: &password,
        is_super_admin: true,
        suspended_at: None::<laravel::time::Timestamp>,
    })
    .await?;

    console.success(format!("`{email}` can now log in at /admin/login."));

    Ok(())
}
