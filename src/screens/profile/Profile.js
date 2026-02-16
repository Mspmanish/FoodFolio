import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Modal,
  Pressable,
  StatusBar,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import Ionicons from "react-native-vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "react-native-linear-gradient";
import { logout } from "../../redux/authSlice";
import FullscreenImageModal from "../../components/FullscreenImageModal";

const PURPLE = "#6C63FF";
const GRAD = ["#7C3AED", "#6C63FF", "#4F46E5"];

export default function Profile({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  const [imageModal, setImageModal] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const display = useMemo(() => {
    const name = user?.name?.trim() || "User";
    const email = user?.email?.trim() || "user@email.com";
    const phone = user?.phone?.trim() || "Not added";
    const address = user?.address?.trim() || "Not added";
    const image = user?.image || null;
    return { name, email, phone, address, image };
  }, [user]);

  const RowItem = ({ icon, title, value, onPress, danger }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.row, danger && styles.rowDanger]}
      onPress={onPress}
    >
      <View style={[styles.rowLeftIcon, danger && styles.rowLeftIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? "#B91C1C" : PURPLE} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && styles.rowTitleDanger]}>
          {title}
        </Text>
        {!!value && (
          <Text style={[styles.rowValue, danger && styles.rowValueDanger]}>
            {value}
          </Text>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={danger ? "#B91C1C" : "#94A3B8"}
      />
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F7FF" }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <LinearGradient
          colors={GRAD}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerWrap}
        >
          <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
            <View style={styles.softGlow1} />
            <View style={styles.softGlow2} />

            <View style={styles.headerRow}>
              <Text style={styles.headerTitle}>Profile</Text>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.headerBtn}
                onPress={() => navigation.navigate("EditProfile")}
              >
                <Ionicons name="create-outline" size={18} color="#fff" />
                <Text style={styles.headerBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.avatarSection}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.avatarOuter}
                onPress={() => setImageModal(true)}
              >
                <Image
                  source={
                    display.image
                      ? { uri: display.image }
                      : require("../../assets/profile.jpg")
                  }
                  style={styles.avatar}
                />
                <View style={styles.badge}>
                  <Ionicons name="camera-outline" size={18} color="#fff" />
                </View>
              </TouchableOpacity>

              <Text style={styles.name}>{display.name}</Text>
              <Text style={styles.email} numberOfLines={1}>
                {display.email}
              </Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.bodyWrapper}>
          <View style={styles.card}>
            <View style={styles.chipsRow}>
              <View style={styles.chip}>
                <View style={styles.chipIconWrap}>
                  <Ionicons name="call-outline" size={16} color={PURPLE} />
                </View>
                <Text style={styles.chipText} numberOfLines={1}>
                  {display.phone}
                </Text>
              </View>

              <View style={styles.chip}>
                <View style={styles.chipIconWrap}>
                  <Ionicons name="location-outline" size={16} color={PURPLE} />
                </View>
                <Text style={styles.chipText} numberOfLines={1}>
                  {display.address}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.9}
              onPress={() => navigation.navigate("EditProfile")}
            >
              <Ionicons name="create-outline" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Edit Profile</Text>
            </TouchableOpacity>

            <View style={{ marginTop: 18 }}>
              <Text style={styles.sectionTitle}>Quick actions</Text>

              <RowItem
                icon="heart-outline"
                title="Favourite Recipes"
                value="View your favourites"
                onPress={() => navigation.navigate("Favourites")}
              />
              <RowItem
                icon="home-outline"
                title="Home"
                value="Go back to feed"
                onPress={() => navigation.navigate("Home")}
              />
              <RowItem
                icon="calendar-outline"
                title="My Diet Plans"
                value="Your created plans"
                onPress={() => navigation.navigate("MyDietPlans")}
              />
            </View>

            <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionTitle}>Account</Text>
              <RowItem
                icon="log-out-outline"
                title="Logout"
                value="Sign out from your account"
                onPress={() => setLogoutModal(true)}
                danger
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <FullscreenImageModal
        visible={imageModal}
        onClose={() => setImageModal(false)}
        source={
          display.image
            ? { uri: display.image }
            : require("../../assets/profile.jpg")
        }
      />

      
      <Modal
        visible={logoutModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setLogoutModal(false)}
      >
        <SafeAreaView style={styles.fullModalSafe} edges={["top", "bottom"]}>
          <Pressable
            style={styles.fullModalBackdrop}
            onPress={() => setLogoutModal(false)}
          />

          <View style={styles.logoutCard}>
            <View style={styles.logoutIconCircle}>
              <Ionicons name="log-out-outline" size={26} color={PURPLE} />
            </View>

            <Text style={styles.logoutTitle}>Logout?</Text>
            <Text style={styles.logoutSub}>
              Are you sure you want to logout from this account?
            </Text>

            <View style={styles.logoutActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.9}
                onPress={() => setLogoutModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmBtn}
                activeOpacity={0.9}
                onPress={() => {
                  setLogoutModal(false);
                  dispatch(logout());
                }}
              >
                <Text style={styles.confirmText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    height: 300,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  softGlow1: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.18)",
    top: -60,
    left: -70,
  },
  softGlow2: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.12)",
    top: 170,
    right: -60,
  },

  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 22, color: "#fff", fontWeight: "900" },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  headerBtnText: { color: "#fff", fontSize: 14, fontWeight: "800" },

  avatarSection: { alignItems: "center", marginTop: 16 },
  avatarOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: { width: 108, height: 108, borderRadius: 54 },
  badge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.32)",
    justifyContent: "center",
    alignItems: "center",
  },
  name: { marginTop: 12, fontSize: 22, color: "#fff", fontWeight: "900" },
  email: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
    paddingHorizontal: 18,
  },

  bodyWrapper: {
    backgroundColor: "#F5F7FF",
    marginTop: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 18,
    paddingHorizontal: 18,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 10,
  },

  chipsRow: { gap: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8FAFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
  },
  chipIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
  },
  chipText: { flex: 1, fontSize: 14, color: "#0F172A", fontWeight: "700" },

  primaryBtn: {
    marginTop: 14,
    height: 54,
    backgroundColor: PURPLE,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    elevation: 6,
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "900" },

  sectionTitle: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "900",
    marginBottom: 10,
    marginLeft: 4,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    padding: 14,
    marginBottom: 10,
    elevation: 1,
    gap: 12,
  },
  rowDanger: { backgroundColor: "#FFF1F2", borderColor: "#FFCDD5" },
  rowLeftIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
  },
  rowLeftIconDanger: { backgroundColor: "#FEE2E2" },
  rowTitle: { fontSize: 15, color: "#0F172A", fontWeight: "900" },
  rowTitleDanger: { color: "#991B1B" },
  rowValue: { fontSize: 12, color: "#64748B", fontWeight: "600", marginTop: 4 },
  rowValueDanger: { color: "#B91C1C" },

 
  fullModalSafe: {
    flex: 1,
    justifyContent: "center",
  },
fullModalBackdrop: {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: "rgba(0,0,0,0.45)",
},

  logoutCard: {
    width: "88%",
    alignSelf: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 22,
    elevation: 25,
    alignItems: "center",
  },
  logoutIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  logoutTitle: { fontSize: 18, color: "#0F172A", fontWeight: "900" },
  logoutSub: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
  },
  logoutActions: { flexDirection: "row", gap: 12, marginTop: 18, width: "100%" },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: PURPLE,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelText: { color: PURPLE, fontSize: 15, fontWeight: "800" },
  confirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: PURPLE,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});
