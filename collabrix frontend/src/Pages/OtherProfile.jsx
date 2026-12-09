import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Loader2, MessageCircle, Share2, UserPlus } from "lucide-react";

import Navbar from "../Components/Navbar";

import ProfileHeader from "../Components/ProfileHeader";
import ProfileAbout from "../Components/ProfileAbout";
import FeaturedSection from "../Components/FeaturedSection";
import ExperienceSection from "../Components/ExperienceSection";
import EducationSection from "../Components/EducationSection";
import Activity from "../Components/Activity";
import ProjectSection from "../Components/ProjectSection";
import ShareModal from "../Components/ShareModal";
import { getMyConnections, sendConnectionRequest } from "../Services/Connection.js";
import { getProfile, getProfileByUserId } from "../Services/Profile.js";

const OtherProfile = () => {

    const { userId } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [relationshipStatus, setRelationshipStatus] = useState("loading");
    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [connectionError, setConnectionError] = useState("");
    const [sendingRequest, setSendingRequest] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, [userId]);

    useEffect(() => {
        let active = true;

        const fetchRelationship = async () => {
            setRelationshipStatus("loading");
            setConnectionError("");

            try {
                const [currentUser, connections] = await Promise.all([
                    getProfile(),
                    getMyConnections(),
                ]);

                if (!active) return;

                const viewingOwnProfile =
                    String(currentUser.id) === String(userId);
                setIsOwnProfile(viewingOwnProfile);

                if (viewingOwnProfile) {
                    setRelationshipStatus("self");
                    return;
                }

                const isConnected = connections.some(
                    (connection) => String(connection.id) === String(userId)
                );
                setRelationshipStatus(isConnected ? "connected" : "not_connected");
            } catch (error) {
                console.error("Failed to load profile connection status:", error);
                if (active) {
                    setRelationshipStatus("error");
                    setConnectionError(
                        error.response?.data?.message ||
                            "Unable to check your connection status."
                    );
                }
            }
        };

        fetchRelationship();

        return () => {
            active = false;
        };
    }, [userId]);

    const fetchProfile = async () => {

        try {

            setLoading(true);

            const result = await getProfileByUserId(userId);
            setProfile(result);

        } catch (error) {

            console.error("Error fetching profile:", error);

        } finally {

            setLoading(false);
        }
    };

    const handleConnect = async () => {
        if (!profile?.id || sendingRequest) return;

        setSendingRequest(true);
        setConnectionError("");

        try {
            await sendConnectionRequest(profile.id);
            setRelationshipStatus("request_sent");
        } catch (error) {
            console.error("Failed to send connection request:", error);
            setConnectionError(
                error.response?.data?.message ||
                    "Unable to send a connection request. Please try again."
            );
        } finally {
            setSendingRequest(false);
        }
    };


    if (loading) {
        return (
            <div className="page-background min-h-screen flex items-center justify-center bg-[#FDFBD4] text-slate-900 transition-colors dark:bg-black dark:text-white">
                Loading profile...
            </div>
        );
    }


    if (!profile) {
        return (
            <div className="page-background min-h-screen flex items-center justify-center bg-[#FDFBD4] text-slate-900 transition-colors dark:bg-black dark:text-white">
                Profile not found
            </div>
        );
    }


    return (
        <div>

            <Navbar />

            <div className="
                page-background
                min-h-screen
                w-full
                bg-[#FDFBD4]
                dark:bg-black
                text-slate-900
                transition-colors
                dark:text-white
                px-4
                py-6
            ">

                <div className="max-w-7xl mx-auto">

                    <main className="space-y-6">

                        <ProfileHeader
                            profile={profile}
                        />

                        {!isOwnProfile && (
                            <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                                <button
                                    type="button"
                                    onClick={() => setShareOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                >
                                    <Share2 size={16} />
                                    Share profile
                                </button>

                                {relationshipStatus === "loading" && (
                                    <span className="inline-flex items-center gap-2 px-2 text-sm text-slate-500 dark:text-zinc-400">
                                        <Loader2 size={16} className="animate-spin" />
                                        Checking connection...
                                    </span>
                                )}

                                {relationshipStatus === "not_connected" && (
                                    <button
                                        type="button"
                                        onClick={handleConnect}
                                        disabled={sendingRequest}
                                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
                                    >
                                        {sendingRequest ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <UserPlus size={16} />
                                        )}
                                        {sendingRequest ? "Sending..." : "Connect"}
                                    </button>
                                )}

                                {relationshipStatus === "request_sent" && (
                                    <span className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                                        <Check size={16} />
                                        Request sent
                                    </span>
                                )}

                                {relationshipStatus === "connected" && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate("/Messages", {
                                                state: { selectedUser: profile },
                                            })
                                        }
                                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        <MessageCircle size={16} />
                                        Message
                                    </button>
                                )}

                                {connectionError && (
                                    <p role="alert" className="w-full text-sm text-rose-600 dark:text-rose-400">
                                        {connectionError}
                                    </p>
                                )}
                            </section>
                        )}

                        <ProfileAbout
                            profile={profile}
                        />

                        <FeaturedSection userId={profile.id} />

                        <ExperienceSection userId={profile.id} />

                        <EducationSection userId={profile.id} />

                        <Activity />

                        <ProjectSection userId={profile.id}/>

                    </main>

                </div>

            </div>

            <ShareModal
                open={shareOpen}
                onClose={() => setShareOpen(false)}
                itemType="PROFILE"
                itemId={profile.id}
                itemTitle={profile.fullName || profile.username || "Profile"}
            />
        </div>
    );
};

export default OtherProfile;