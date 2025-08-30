"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function Profile() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const getUserProfile = async () => {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/");
        return;
      }

      setUser(user);

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error(profileError);
        setError(profileError.message);
      } else {
        setProfile(profileData || {});
        setUsername(profileData?.username ?? "");
        setFullName(profileData?.full_name ?? "");
      }

      setLoading(false);
    };

    getUserProfile();
  }, [router]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
    else router.push("/");
  };

  const handleUpdateProfile = async () => {
    setError("");

    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, username, full_name: fullName }, { returning: "minimal" });

    if (error) setError(error.message);
    else {
      alert("Profile updated successfully!");
      setProfile({ ...profile, username, full_name: fullName });
    }
  };

  if (!mounted) return null;
  if (loading) return <p className="text-center mt-10 text-gray-700">Loading...</p>;
  if (error) return <p className="text-center text-red-500 mt-10">{error}</p>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-lg rounded-lg p-6 w-full max-w-4xl flex flex-col md:flex-row gap-6">
        {/* Left: Profile Details */}
        <div className="flex-1 border-r md:pr-6 text-left">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Profile Details</h1>
          <p className="text-gray-800 mb-2">
            <strong className="text-gray-900">Email:</strong> {user.email}
          </p>
          {profile.username && (
            <p className="text-gray-800 mb-2">
              <strong className="text-gray-900">Username:</strong> {profile.username}
            </p>
          )}
          {profile.full_name && (
            <p className="text-gray-800 mb-2">
              <strong className="text-gray-900">Full Name:</strong> {profile.full_name}
            </p>
          )}
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white p-2 rounded mt-6 hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Right: Update Form */}
        <div className="flex-1 text-left">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Update Profile</h1>
          <div className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border p-2 rounded w-full text-gray-900"
            />
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="border p-2 rounded w-full text-gray-900"
            />
            <button
              onClick={handleUpdateProfile}
              className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition-colors"
            >
              Update Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
