import { Form, Head } from '@inertiajs/react';

export default function Login() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4 font-sans text-ink">
            <Head title="Admin login" />

            <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8">
                <div className="mb-6 flex items-center justify-center gap-2 font-display text-xl font-bold">
                    <span className="h-3 w-3 rounded-sm bg-danger" />
                    Calendra Admin
                </div>

                <Form action="/admin/login" method="post" resetOnSuccess={['password']}>
                    {({ errors, processing }) => (
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Email</label>
                                <input
                                    name="email"
                                    type="email"
                                    className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Password</label>
                                <input
                                    name="password"
                                    type="password"
                                    className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                                />
                                {errors.password && <p className="mt-1 text-xs text-danger">{errors.password}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                Log in
                            </button>
                        </div>
                    )}
                </Form>
            </div>
        </div>
    );
}
