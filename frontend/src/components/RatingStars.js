import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

export function RatingStars({ rating, onChange, size = 20 }) {
  const stars = [1, 2, 3, 4, 5];
  const interactive = typeof onChange === "function";

  return (
    <View style={styles.row}>
      {stars.map((star) => {
        const filled = star <= Math.round(rating);
        const Wrapper = interactive ? Pressable : View;
        return (
          <Wrapper key={star} onPress={interactive ? () => onChange(star) : undefined}>
            <Text style={{ fontSize: size, color: filled ? colors.primary : colors.border }}>★</Text>
          </Wrapper>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 4,
  },
});
