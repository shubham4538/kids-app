import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated";

import SafeLayout from "@/components/layouts/safe-layout";
import DuolingoButton from "@/components/ui/buttons/ButtonPrimaryAnimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
}

const ONBOARDING_SLIDES: Slide[] = [
  {
    id: "1",
    title: "Learn anytime, anywhere",
    subtitle: "Bite-sized lessons make it easy to practice every day.",
    emoji: "🦉",
  },
  {
    id: "2",
    title: "Stay motivated daily",
    subtitle: "Earn rewards, keep your streaks alive, and reach your goals.",
    emoji: "🔥",
  },
  {
    id: "3",
    title: "Build real confidence",
    subtitle: "Master key conversation skills with interactive challenges.",
    emoji: "🎯",
  },
];

export const OnboardingStaticScreen = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const handleRedirectToWelcome = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    console.log("Redirecting to Welcome Screen...");
    router.push("/(auth)");
  };

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleRedirectToWelcome();
    }
  };

  const currentSlide = ONBOARDING_SLIDES[currentIndex];
  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;

  return (
    <SafeLayout>
      {/* Top Header / Skip */}
      <View style={styles.header}>
        <View style={styles.progressDotsContainer}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        <Pressable onPress={handleRedirectToWelcome} hitSlop={12}>
          <Text style={styles.skipText}>SKIP</Text>
        </Pressable>
      </View>

      {/* Non-swipeable Animated Slide Container */}
      <View style={styles.slideWrapper}>
        <Animated.View
          key={currentSlide.id}
          style={styles.slide}
          entering={FadeInRight.duration(300)}
          exiting={FadeOutLeft.duration(200)}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.emoji}>{currentSlide.emoji}</Text>
          </View>
          <Text style={styles.title}>{currentSlide.title}</Text>
          <Text style={styles.subtitle}>{currentSlide.subtitle}</Text>
        </Animated.View>
      </View>

      {/* Action Footer */}
      <DuolingoButton
        title={isLastSlide ? "GET STARTED" : "CONTINUE"}
        onPress={handleNext}
      />
    </SafeLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressDotsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  activeDot: {
    width: 24,
    backgroundColor: "#58CC02",
  },
  inactiveDot: {
    width: 8,
    backgroundColor: "#E5E5E5",
  },
  skipText: {
    fontSize: 14,
    fontFamily: "QuicksandBold",
    color: "#8c8c8c",
    letterSpacing: 0.8,
  },
  slideWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  slide: {
    width: SCREEN_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#F7F7F7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 24,
    fontFamily: "QuicksandBold",
    color: "#4B4B4B",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "QuicksandSemibold",
    color: "#777777",
    textAlign: "center",
    lineHeight: 22,
  },
});

export default OnboardingStaticScreen;
