import DuolingoButton from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

interface OnboardingScreenProps {
  onFinish?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onFinish,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const flatListRef = useRef<FlatList<Slide>>(null);

  const handleRedirectToWelcome = () => {
    if (onFinish) {
      onFinish();
    } else {
      router.push("/(auth)");
      console.log("Redirecting to Welcome Screen...");
    }
  };

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    } else {
      handleRedirectToWelcome();
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (
      index !== currentIndex &&
      index >= 0 &&
      index < ONBOARDING_SLIDES.length
    ) {
      setCurrentIndex(index);
    }
  };

  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={styles.slide}>
      <View style={styles.iconContainer}>
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.container}>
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

      {/* Swipeable Horizontal Slides (Right to Left flow) */}
      <FlatList
        ref={flatListRef}
        data={ONBOARDING_SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
      />

      {/* Action Footer */}
      <View style={styles.footer}>
        <DuolingoButton
          title={isLastSlide ? "GET STARTED" : "CONTINUE"}
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 16,
    height: 48,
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
    fontWeight: "800",
    color: "#AFAFAF",
    letterSpacing: 0.8,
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
    fontWeight: "800",
    color: "#4B4B4B",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#777777",
    textAlign: "center",
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});

export default OnboardingScreen;
