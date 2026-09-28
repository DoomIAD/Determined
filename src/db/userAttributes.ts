import { dbPromise } from "./database";

export type UserAttributes = {
    birthdate: string | null;
    gender: "male" | "female" | "other" | null;
    height: number | null;
    neck_circumference: number | null;
    waist_circumference: number | null;
};

export async function getUserAttributes(): Promise<UserAttributes | null> {
    const db = await dbPromise;

    const attributes = await db.getFirstAsync<UserAttributes>(
        "SELECT * FROM user_attributes LIMIT 1"
    );

    return attributes ?? null;
}

export async function setUserAttributes(
    birthdate: Date,
    gender: "male" | "female" | "other",
    height: number,
    neckCircumference: number,
    waistCircumference: number
): Promise<void> {
    const db = await dbPromise;

    // This app only supports one local user.
    await db.runAsync("DELETE FROM user_attributes");

    await db.runAsync(
        `INSERT INTO user_attributes
            (
                birthdate,
                gender,
                height,
                neck_circumference,
                waist_circumference
            )
            VALUES (?, ?, ?, ?, ?)`,
        birthdate.toISOString(),
        gender,
        height,
        neckCircumference,
        waistCircumference
    );
}